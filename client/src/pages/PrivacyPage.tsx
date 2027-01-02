import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PrivacyPage() {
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
          <p className="text-sm font-semibold text-brand">
            Your privacy matters
          </p>

          <h1 className="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-3 text-sm text-muted">
            Last updated: 31 December 2026
          </p>

          <p className="mt-6 leading-7 text-muted">
            This Privacy Policy explains what information Tallyo collects, how
            it is used, and what choices you have when using the application.
          </p>
        </header>

        <div className="mt-12 space-y-10">
          <section>
            <h2 className="text-xl font-semibold">
              1. Information We Collect
            </h2>

            <p className="mt-3 leading-7 text-muted">
              When you create an account and use Tallyo, we may collect the
              following information:
            </p>

            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-muted">
              <li>
                <strong className="text-fg">Account information:</strong> Your
                name, email address and profile picture, where available.
              </li>
              <li>
                <strong className="text-fg">Sign-in information:</strong> The
                authentication provider you use, such as Google or GitHub.
              </li>
              <li>
                <strong className="text-fg">Subscription information:</strong>{' '}
                Service names, prices, currencies, billing frequencies,
                categories, renewal dates, trial dates and optional payment
                method details that you enter.
              </li>
              <li>
                <strong className="text-fg">Preferences:</strong> Your selected
                currency and monthly budget settings.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              2. How We Use Your Information
            </h2>

            <p className="mt-3 leading-7 text-muted">
              We use the information you provide to operate and improve the
              application's core features, including:
            </p>

            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-muted">
              <li>Displaying your subscriptions and spending summaries.</li>
              <li>Calculating monthly and yearly subscription expenses.</li>
              <li>Tracking upcoming renewals and free-trial deadlines.</li>
              <li>Sending subscription reminders and budget notifications.</li>
              <li>Maintaining your account and application preferences.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold">3. Email Notifications</h2>

            <p className="mt-3 leading-7 text-muted">
              Tallyo may send email notifications to the email address
              associated with your account.
            </p>

            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-muted">
              <li>
                Subscription renewal reminders are scheduled 7, 3 and 1 day
                before the renewal date.
              </li>
              <li>
                Free-trial reminders are scheduled 3 and 1 day before the trial
                ends.
              </li>
              <li>
                Budget notifications may include your monthly spending and
                configured budget.
              </li>
            </ul>

            <p className="mt-4 leading-7 text-muted">
              These notifications are intended to help you stay informed about
              upcoming charges and your subscription spending.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">4. Bank Information</h2>

            <p className="mt-3 leading-7 text-muted">
              Tallyo does not connect to your bank account or require your
              banking credentials. You manually add and manage your subscription
              information within the application.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">5. Account Security</h2>

            <p className="mt-3 leading-7 text-muted">
              You can access your account using the supported sign-in methods,
              including email and password, Google and GitHub. We use
              authentication mechanisms to protect access to your account.
            </p>

            <p className="mt-4 leading-7 text-muted">
              Please keep your sign-in credentials secure and do not share
              access to your account with others.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              6. Account and Data Deletion
            </h2>

            <p className="mt-3 leading-7 text-muted">
              You can request account deletion through the Settings page.
              Deleting your account removes your user record and associated
              subscription records from the application's database.
            </p>

            <p className="mt-4 leading-7 text-muted">
              The application also attempts to cancel scheduled reminders
              associated with your subscriptions. Cancellation of those
              scheduled tasks may not always succeed.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              7. Third-Party Services
            </h2>

            <p className="mt-3 leading-7 text-muted">
              Certain application features rely on third-party services for
              authentication, email delivery and scheduled reminder processing.
              These services may process information as needed to provide their
              respective functionality and are subject to their own privacy
              policies.
            </p>
          </section>
          <section>
            <h2 className="text-xl font-semibold">
              8. Third-Party Brands and Trademarks
            </h2>

            <p className="mt-3 leading-7 text-muted">
              Tallyo is an independent subscription management tool. All third-party
              product names, logos and trademarks displayed in the application belong
              to their respective owners. Their use is for identification purposes
              only and does not imply any endorsement, sponsorship or affiliation
              with Tallyo.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold">
              9. Changes to This Policy
            </h2>

            <p className="mt-3 leading-7 text-muted">
              This Privacy Policy may be updated as the application evolves.
              Any changes will be reflected on this page along with an updated
              revision date.
            </p>
          </section>
        </div>

        <div className="mt-14 border-t border-line pt-8">
          <p className="text-sm text-muted">
            Have questions about how your information is handled? Please refer
            to the project's official contact information.
          </p>

          <Link
            to="/terms"
            className="mt-4 inline-flex text-sm font-semibold text-brand transition hover:opacity-80"
          >
            Read our Terms of Service
          </Link>
        </div>
      </article>
    </main>
  );
}