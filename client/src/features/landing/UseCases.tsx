import {
  GraduationCap,
  Laptop,
  Sparkles,
} from 'lucide-react';

const useCases = [
  {
    icon: GraduationCap,
    title: 'Students',
    description:
      'Keep track of streaming services, learning platforms, and student subscriptions without losing sight of your budget.',
  },
  {
    icon: Laptop,
    title: 'Freelancers and creators',
    description:
      'Manage the tools and software you rely on, from design platforms to productivity apps, all in one place.',
  },
  {
    icon: Sparkles,
    title: 'Free-trial hunters',
    description:
      'Try new services without losing track of when a free trial ends and a paid subscription begins.',
  },
];

export function UseCases() {
  return (
    <section
      className="border-y border-line bg-surface/50 px-6 py-20"
      aria-labelledby="use-cases-heading"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Made for your everyday life
          </p>

          <h2
            id="use-cases-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Your subscriptions.{' '}
            <span className="text-brand">Your way.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            Whether you are studying, creating, or exploring new services,
            know exactly what you have signed up for.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {useCases.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className="rounded-2xl border border-line bg-surface p-7"
              >
                <div className="flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Icon className="size-6" />
                </div>

                <h3 className="mt-6 text-lg font-semibold text-fg">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}