import {
  Database,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

const trustPoints = [
  {
    icon: Database,
    title: 'Only the essentials',
    description:
      'We store your name, email and the subscriptions you add.',
  },
  {
    icon: ShieldCheck,
    title: 'No bank access',
    description:
      'We never ask for bank access. You add your subscriptions yourself.',
  },
  {
    icon: Trash2,
    title: 'Your data, your choice',
    description:
      'Delete your account any time in Settings.',
  },
];

export function Trust() {
  return (
    <section
      className="border-y border-line bg-surface/50 px-6 py-20 sm:py-24"
      aria-labelledby="trust-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Privacy matters
          </p>

          <h2
            id="trust-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Your subscriptions.{' '}
            <span className="text-brand">Your information.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            Managing your subscriptions shouldn't mean giving up
            control of your personal information.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {trustPoints.map((point) => {
            const Icon = point.icon;

            return (
              <article
                key={point.title}
                className="rounded-2xl border border-line bg-surface p-7"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-6 text-lg font-semibold text-fg">
                  {point.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {point.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}