import { env } from '../../config/env';
import { dayjs } from '../../core/date';
import { logger } from '../../core/logger';
import { sendMail } from '../../lib/mailer';
import { Subscription } from '../subscriptions/subscription.model';
import {
  summarize,
  type CalcSub,
} from '../subscriptions/subscriptions.calc';
import { User } from '../users/user.model';
import { budgetEmail } from './email.templates';

export async function checkBudget(userId: string) {
  try {
    const user = await User.findById(userId)
      .select('name email settings')
      .lean();

    if (!user || !user.settings) return;

    const settings = user.settings;
    const limit = settings.monthlyBudget ?? 0;

    if (!limit) return;

    const subs = (await Subscription.find({
      user: userId,
      status: 'active',
    }).lean()) as unknown as CalcSub[];

    const { monthlyTotal } = summarize(
      subs,
      settings.currency,
    );

    if (monthlyTotal <= limit) return;

    const month = dayjs.utc().format('YYYY-MM');

    // Atomic claim: only one concurrent request can claim this month's alert.
    const claimed = await User.findOneAndUpdate(
      {
        _id: userId,
        'settings.budgetAlertMonth': { $ne: month },
      },
      {
        $set: { 'settings.budgetAlertMonth': month },
      },
    );

    if (!claimed) return;

    try {
      await sendMail({
        to: user.email,
        ...budgetEmail({
          userName: user.name,
          spent: monthlyTotal,
          budget: limit,
          currency: settings.currency,
          appUrl: env.CLIENT_URL + '/app/budget',
        }),
      });
    } catch (err) {
      await User.updateOne(
        { _id: userId },
        { $set: { 'settings.budgetAlertMonth': null } },
      );

      throw err;
    }
  } catch (err) {
    logger.error({ err, userId }, 'budget check failed');
  }
}