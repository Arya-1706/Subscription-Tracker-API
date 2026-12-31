 import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Is Tallyo free?',
    answer:
      'Yes. You can use Tallyo for free without adding a payment card.',
  },
  {
    question: 'Do I need an account to try the demo?',
    answer:
      'No. You can explore the demo without creating an account or signing in.',
  },
  {
    question: 'Does it connect to my bank?',
    answer:
      'No. Tallyo does not connect to your bank. You add your subscriptions and their details yourself.',
  },
  {
    question: 'Which sign-in methods work?',
    answer:
      'You can sign in using Google, GitHub, or your email and password.',
  },
  {
    question: 'What emails will I get?',
    answer:
      'You will receive reminders before upcoming subscription renewals and before free trials end, according to the reminder schedule.',
  },
  {
    question: 'Can I delete my data?',
    answer:
      'Yes. You can delete your account from Settings. Account deletion removes your account and associated subscription data.',
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="px-6 py-20 sm:py-24"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-brand">
            Got questions?
          </p>

          <h2
            id="faq-heading"
            className="mt-3 text-3xl font-bold tracking-tight text-fg sm:text-4xl"
          >
            Frequently asked{' '}
            <span className="text-brand">questions.</span>
          </h2>

          <p className="mt-4 leading-7 text-muted">
            A few things you might want to know before getting started.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-xl border border-line bg-surface px-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-sm font-semibold text-fg [&::-webkit-details-marker]:hidden">
                {faq.question}

                <ChevronDown className="size-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" />
              </summary>

              <p className="pb-5 pr-8 text-sm leading-7 text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}