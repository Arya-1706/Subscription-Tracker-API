import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <main className="min-h-screen bg-bg px-6 py-12 text-fg sm:py-20">
      <article className="mx-auto max-w-3xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-fg"
        >
          <ArrowLeft className="size-4" />
          Back to home
        </Link>

        <header className="mt-10">
          <p className="text-sm font-semibold text-brand">The basics</p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Terms of Service
          </h1>

          <p className="mt-3 text-sm text-muted">
            Last updated: 31 December 2026
          </p>

          <p className="mt-6 leading-7 text-muted">
            These Terms of Service explain the conditions for using Tallyo. By
            accessing or using the application, you agree to these terms.
          </p>
        </header>

        <div className="mt-12 space-y-10">
          <section>
            <h2 className="text-xl font-semibold">
              1. About Tallyo
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Tallyo is an application designed to help users organize their
              subscriptions, monitor recurring expenses, track free trials and
              manage monthly budgets.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              2. Eligibility and Accounts
            </h2>
            <p className="mt-3 leading-7 text-muted">
              You are responsible for providing accurate information when
              creating an account and keeping your sign-in credentials secure.
              You are also responsible for activities performed through your
              account.
            </p>
            <p className="mt-4 leading-7 text-muted">
              You must not knowingly use another person's account without
              permission or attempt to gain unauthorized access to the
              application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              3. Accuracy of Subscription Information
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Subscription information, including prices, billing frequencies,
              renewal dates and trial deadlines, is entered and maintained by
              you.
            </p>
            <p className="mt-4 leading-7 text-muted">
              You are responsible for ensuring that the information you enter
              is accurate and up to date. Tallyo does not independently verify
              billing details with subscription providers.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              4. Reminders and Notifications
            </h2>
            <p className="mt-3 leading-7 text-muted">
              The application may send email reminders about upcoming
              subscription renewals, free-trial deadlines and budget
              notifications.
            </p>
            <p className="mt-4 leading-7 text-muted">
              These reminders are provided as a convenience. Delivery may be
              affected by email providers, scheduling services, network
              conditions or technical issues.
            </p>
            <p className="mt-4 leading-7 text-muted">
              You remain responsible for managing your subscriptions, checking
              renewal dates and cancelling services directly with their
              respective providers when necessary.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              5. No Financial or Billing Services
            </h2>
            <p className="mt-3 leading-7 text-muted">
              Tallyo is an organizational tool. It does not process subscription
              payments, manage bank accounts, cancel subscriptions on your
              behalf or provide financial advice.
            </p>
            <p className="mt-4 leading-7 text-muted">
              Any spending summaries or budget calculations are based on the
              information you provide and should be treated as estimates for
              personal tracking.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">6. Acceptable Use</h2>
            <p className="mt-3 leading-7 text-muted">
              You agree not to misuse the application. This includes:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-muted">
              <li>
                Attempting to access accounts or data without authorization.
              </li>
              <li>Interfering with the application's normal operation.</li>
              <li>Using the application for unlawful activities.</li>
              <li>
                Introducing malicious code or attempting to exploit security
                vulnerabilities.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              7. Availability and Changes
            </h2>
            <p className="mt-3 leading-7 text-muted">
              We aim to keep Tallyo available and functioning, but uninterrupted
              access is not guaranteed. Features may change, become temporarily
              unavailable or be discontinued as the application develops.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">8. Account Deletion</h2>
            <p className="mt-3 leading-7 text-muted">
              You may request account deletion through the Settings page.
              Account deletion removes your account and associated subscription
              records from the application's database.
            </p>
            <p className="mt-4 leading-7 text-muted">
              Scheduled reminder cancellation is attempted during deletion,
              but cancellation may not always succeed immediately.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">9. Disclaimer</h2>
            <p className="mt-3 leading-7 text-muted">
              Tallyo is provided on an "as is" and "as available" basis. To the
              extent permitted by applicable law, no guarantee is made that the
              application will always be accurate, uninterrupted or free of
              errors.
            </p>
            <p className="mt-4 leading-7 text-muted">
              You should not rely solely on application notifications to avoid
              subscription charges or missed renewal deadlines.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              10. Changes to These Terms
            </h2>
            <p className="mt-3 leading-7 text-muted">
              These terms may be updated as the application evolves. Updated
              terms will be published on this page with a revised date.
              Continued use of the application after changes are published
              constitutes acceptance of the updated terms, to the extent
              permitted by applicable law.
            </p>
          </section>
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <p className="text-sm text-muted">
            For questions about these terms, please refer to the project's
            official contact information.
          </p>

          <Link
            to="/privacy"
            className="mt-4 inline-flex text-sm font-semibold text-brand transition hover:opacity-80"
          >
            Read our Privacy Policy
          </Link>
        </div>
      </article>
    </main>
  );
}