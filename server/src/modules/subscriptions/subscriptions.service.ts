import { env } from '../../config/env';
import { AppError } from '../../core/AppError';
import { utcDay } from '../../core/date';
import { checkBudget } from '../reminders/budget.service';
import {
  cancelReminders,
  rescheduleReminders,
  scheduleReminders,
} from '../reminders/reminders.service';
import { User } from '../users/user.model';
import { Subscription, type SubscriptionDoc } from './subscription.model';
import { toDTO } from './subscriptions.dto';
import {
  budgetStatus,
  daysUntil,
  eventsBetween,
  nextChargeAfter,
  summarize,
  type CalcSub,
} from './subscriptions.calc';
import type {
  CreateBody,
  ListQuery,
  UpdateBody,
} from './subscriptions.schema';

const SCHEDULE_FIELDS = [
  'startDate',
  'frequency',
  'isTrial',
  'trialEndsAt',
] as const;

const invalid = (path: string, message: string) =>
  new AppError(400, 'VALIDATION_ERROR', path + ': ' + message, [
    { path, message },
  ]);

/** Ids come from the URL. Anything that is not a valid id is simply "not found", never a 500. */
async function findOwned(userId: string, id: string) {
  if (id.length !== 24 || !/^[0-9a-f]+$/i.test(id)) {
    throw AppError.notFound('Subscription');
  }

  const sub = await Subscription.findOne({ _id: id, user: userId });

  if (!sub) {
    throw AppError.notFound('Subscription');
  }

  return sub;
}

/** Keeps trialEndsAt and renewalDate consistent. The one place that computes renewalDate. */
function applySchedule(s: SubscriptionDoc) {
  if (s.isTrial) {
    if (!s.trialEndsAt) {
      throw invalid('trialEndsAt', 'Trial end date is required');
    }

    if (s.trialEndsAt < s.startDate) {
      throw invalid('trialEndsAt', 'Trial cannot end before it starts');
    }

    if (s.trialEndsAt < utcDay().toDate()) {
      throw invalid('trialEndsAt', 'Trial end date is in the past');
    }

    s.renewalDate = s.trialEndsAt;
  } else {
    s.trialEndsAt = undefined;
    s.renewalDate = nextChargeAfter(s.startDate, s.frequency);
  }
}

export async function create(userId: string, input: CreateBody) {
  const user = await User.findById(userId)
    .select('settings.currency')
    .lean();

  if (!user) throw AppError.unauthorized();

  if (
    (await Subscription.countDocuments({ user: userId })) >=
    env.MAX_SUBSCRIPTIONS_PER_USER
  ) {
    throw AppError.conflict(
      'You can track up to ' +
        env.MAX_SUBSCRIPTIONS_PER_USER +
        ' subscriptions. Remove one to add another.',
      'LIMIT_REACHED',
    );
  }

  const sub = new Subscription({
    ...input,
    user: userId,
    currency: input.currency ?? user.settings?.currency ?? 'INR',
  });

  applySchedule(sub);
  await sub.save();

  await scheduleReminders(sub);
  await checkBudget(userId);

  return toDTO(sub);
}

export async function list(userId: string, q: ListQuery) {
  const filter: Record<string, unknown> = { user: userId };

  if (q.status) filter.status = q.status;
  if (q.category) filter.category = q.category;

  let docs = await Subscription.find(filter)
    .sort({ [q.sort.startsWith('-') ? q.sort.slice(1) : q.sort]:
      q.sort.startsWith('-') ? -1 : 1, _id: 1 })
    .collation({ locale: 'en', strength: 2 })
    .lean();

  // Search in memory to avoid regex-injection risk.
  if (q.q) {
    const needle = q.q.toLowerCase();
    docs = docs.filter((d) => d.name.toLowerCase().includes(needle));
  }

  const start = (q.page - 1) * q.limit;

  return {
    items: docs.slice(start, start + q.limit).map(toDTO),
    meta: {
      total: docs.length,
      page: q.page,
      limit: q.limit,
    },
  };
}

export async function get(userId: string, id: string) {
  return toDTO(await findOwned(userId, id));
}

export async function update(
  userId: string,
  id: string,
  patch: UpdateBody,
) {
  const sub = await findOwned(userId, id);
  const oldRunId = sub.workflowRunId;
  const oldRenewal = sub.renewalDate.getTime();

  sub.set(patch);

  if (SCHEDULE_FIELDS.some((k) => k in patch)) {
    applySchedule(sub);
  }

  await sub.save();

  if (
    sub.status === 'active' &&
    sub.renewalDate.getTime() !== oldRenewal
  ) {
    await rescheduleReminders(sub, oldRunId);
  }

  await checkBudget(userId);

  return toDTO(sub);
}

export async function cancel(userId: string, id: string) {
  const sub = await findOwned(userId, id);

  if (sub.status === 'canceled') return toDTO(sub);

  const runId = sub.workflowRunId;

  sub.status = 'canceled';
  sub.canceledAt = new Date();
  sub.workflowRunId = undefined;

  await sub.save();
  await cancelReminders(runId);
  await checkBudget(userId);

  return toDTO(sub);
}

export async function keepTrial(userId: string, id: string) {
  const sub = await findOwned(userId, id);

  if (sub.status !== 'active') {
    throw AppError.conflict('This subscription is canceled');
  }

  if (!sub.isTrial) {
    throw AppError.conflict('This is not a free trial', 'NOT_A_TRIAL');
  }

  const oldRunId = sub.workflowRunId;

  // The first paid charge is the new anchor.
  sub.startDate = sub.trialEndsAt!;
  sub.isTrial = false;
  sub.trialEndsAt = undefined;
  sub.renewalDate = nextChargeAfter(sub.startDate, sub.frequency);

  await sub.save();
  await rescheduleReminders(sub, oldRunId);
  await checkBudget(userId);

  return toDTO(sub);
}

export async function remove(userId: string, id: string) {
  const sub = await findOwned(userId, id);
  const runId = sub.workflowRunId;

  await sub.deleteOne();
  await cancelReminders(runId);
  await checkBudget(userId);
}

// ---- Read models: computed from the user's active subscriptions ----

async function activeContext(userId: string) {
  const [user, subs] = await Promise.all([
    User.findById(userId).select('settings').lean(),
    Subscription.find({ user: userId, status: 'active' }).lean(),
  ]);

  if (!user) throw AppError.unauthorized();

  return {
    currency: user.settings?.currency ?? 'INR',
    budget: user.settings?.monthlyBudget ?? 0,
    subs: subs as unknown as CalcSub[],
  };
}

export async function summary(userId: string) {
  const { currency, subs } = await activeContext(userId);
  const today = utcDay();

  return {
    ...summarize(subs, currency),
    upcoming: eventsBetween(
      subs,
      today.toDate(),
      today.add(30, 'day').toDate(),
    ),
  };
}

export async function calendar(userId: string, month?: string) {
  const { subs } = await activeContext(userId);

  const from = month
    ? utcDay(month + '-01')
    : utcDay().startOf('month');

  return eventsBetween(
    subs,
    from.toDate(),
    from.add(1, 'month').toDate(),
  );
}

export async function budget(userId: string) {
  const { currency, budget: limit, subs } = await activeContext(userId);

  return {
    currency,
    ...budgetStatus(summarize(subs, currency).monthlyTotal, limit),
  };
}

export async function trials(userId: string) {
  const { subs } = await activeContext(userId);

  return subs
    .filter((s) => s.isTrial)
    .map((s) => ({
      ...toDTO(s),
      daysLeft: daysUntil(s.renewalDate),
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft);
}