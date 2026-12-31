import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleDollarSign,
  LayoutDashboard,
  MoonStar,
  Zap,
} from 'lucide-react';

const features = [
  {
    icon: LayoutDashboard,
    title: 'Subscription dashboard',
    description:
      'See all your subscriptions, upcoming renewals, and total spending in one place.',
  },
  {
    icon: CalendarDays,
    title: 'Renewal calendar',
    description:
      'Get a clear view of upcoming payments and never lose track of renewal dates.',
  },
  {
    icon: CircleDollarSign,
    title: 'Budget alerts',
    description:
      'Set a monthly spending limit and get notified when you cross it.',
  },
  {
    icon: ChartNoAxesCombined,
    title: 'Trial tracker',
    description:
      'Keep an eye on free trials and know when they are about to end.',
  },
  {
    icon: Zap,
    title: 'Quick-add presets',
    description:
      'Add popular subscriptions quickly with ready-to-use presets.',
  },
  {
    icon: MoonStar,
    title: 'Light and dark themes',
    description:
      'Choose the appearance that feels comfortable for you.',
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="px-6 py-20 sm:py-24"
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Everything in one place
          </p>

          <h2
            id="features-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Less tracking manually.{' '}
            <span className="text-brand">More peace of mind.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            The essentials to help you stay organised and in control
            of your recurring expenses.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="rounded-2xl border border-line bg-surface p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-fg">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}