import {
  CalendarClock,
  CreditCard,
  Tv,
} from 'lucide-react';

const problems = [
  {
    icon: CalendarClock,
    title: 'A free trial quietly turned paid',
    description:
      'You signed up for a free trial, forgot the end date, and suddenly got charged.',
  },
  {
    icon: CreditCard,
    title: 'A yearly plan you forgot',
    description:
      'An annual subscription renews before you even realise it is due.',
  },
  {
    icon: Tv,
    title: 'Five streaming apps, one you watch',
    description:
      'Multiple subscriptions keep charging while some barely get used.',
  },
];

export function Problem() {
  return (
    <section
      className="border-y border-line bg-surface/50 px-6 py-20"
      aria-labelledby="problem-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Sound familiar?
          </p>

          <h2
            id="problem-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Small subscriptions.{' '}
            <span className="text-brand">Big surprises.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            It is easy to lose track of what you are paying for
            when everything renews on a different date.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {problems.map((problem) => {
            const Icon = problem.icon;

            return (
              <article
                key={problem.title}
                className="rounded-2xl border border-line bg-surface p-7 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-6 text-lg font-semibold text-fg">
                  {problem.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {problem.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}