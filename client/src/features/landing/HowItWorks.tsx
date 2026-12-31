import {
  BellRing,
  CalendarCheck,
  CircleDollarSign,
  Plus,
} from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Plus,
    title: 'Add what you pay for',
    subtitle: '30 seconds',
    description:
      'Tap Netflix or Spotify, enter the price, and add your subscription.',
    visual: (
      <div className="flex flex-wrap gap-2">
        {['Netflix', 'Spotify', 'YouTube', 'Figma'].map((name) => (
          <span
            key={name}
            className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-fg"
          >
            {name}
          </span>
        ))}
      </div>
    ),
  },
  {
    number: '02',
    icon: CircleDollarSign,
    title: 'See the real cost',
    subtitle: 'Monthly and yearly',
    description:
      'Understand your monthly and yearly spending, and see where your money goes.',
    visual: (
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs text-muted">Monthly</p>
          <p className="mt-1 text-lg font-bold text-fg">₹649</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-3">
          <p className="text-xs text-muted">Yearly</p>
          <p className="mt-1 text-lg font-bold text-brand">₹7,788</p>
        </div>
      </div>
    ),
  },
  {
    number: '03',
    icon: BellRing,
    title: 'Get nudged before you are charged',
    subtitle: 'Timely email reminders',
    description:
      'Get an email 7, 3 and 1 days before a renewal, and 3 and 1 days before a trial ends.',
    visual: (
      <div className="rounded-xl border border-line bg-surface p-3">
        <div className="flex items-center gap-2">
          <BellRing className="size-4 text-brand" />
          <span className="text-xs font-semibold text-fg">
            Upcoming renewal
          </span>
        </div>
        <p className="mt-2 text-sm font-medium text-fg">
          Your subscription renews soon.
        </p>
        <p className="mt-1 text-xs text-muted">
          Reminder: 3 days before renewal
        </p>
      </div>
    ),
  },
  {
    number: '04',
    icon: CalendarCheck,
    title: 'Stay under budget',
    subtitle: 'Keep spending in check',
    description:
      'Get one alert when you cross your budget limit, then review and cancel what you do not use.',
    visual: (
      <div className="rounded-xl border border-line bg-surface p-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted">Monthly budget</span>
          <span className="font-semibold text-fg">91%</span>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
          <div className="h-full w-[91%] rounded-full bg-brand" />
        </div>
        <p className="mt-2 text-xs text-muted">
          You are close to your monthly limit.
        </p>
      </div>
    ),
  },
];

const weekEvents = [
  { day: 'Monday', event: 'Spotify renews in 3 days' },
  { day: 'Thursday', event: 'Your Figma trial ends tomorrow' },
  { day: 'Sunday', event: 'You are at 91% of your budget' },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="px-6 py-20 sm:py-24"
      aria-labelledby="how-it-works-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Simple by design
          </p>

          <h2
            id="how-it-works-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Know what you pay for.{' '}
            <span className="text-brand">Stay in control.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            Everything you need to manage your subscriptions, in four simple steps.
          </p>
        </div>

        <ol className="mt-14 grid gap-6 sm:grid-cols-2">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <li
                key={step.number}
                className="rounded-2xl border border-line bg-surface p-6 sm:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-brand">
                    STEP {step.number}
                  </span>
                  <Icon className="size-5 text-muted" />
                </div>

                <h3 className="mt-5 text-xl font-semibold text-fg">
                  {step.title}
                </h3>

                <p className="mt-1 text-sm font-medium text-brand">
                  {step.subtitle}
                </p>

                <p className="mt-3 min-h-14 text-sm leading-7 text-muted">
                  {step.description}
                </p>

                <div className="mt-6 rounded-xl bg-bg p-4">
                  {step.visual}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-12 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h3 className="text-lg font-semibold text-fg">
            A typical week
          </h3>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {weekEvents.map((item) => (
              <div
                key={item.day}
                className="rounded-xl bg-bg p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-brand">
                  {item.day}
                </p>
                <p className="mt-2 text-sm leading-6 text-fg">
                  {item.event}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}