import { features } from '../src/config/env';
import { sendMail } from '../src/lib/mailer';

async function main() {
  const recipient = process.argv[2];

  if (!recipient) {
    throw new Error(
      'Usage: npm run email:test -- recipient@example.com',
    );
  }

  if (!features.email) {
    throw new Error(
      'Email is not configured. Check EMAIL_USER and EMAIL_PASSWORD.',
    );
  }

  await sendMail({
    to: recipient,
    subject: 'Subscription Tracker - Test Email',
    text: 'Your Subscription Tracker email configuration is working!',
    html: '<h2>Email configuration successful!</h2><p>Your Subscription Tracker mailer is working.</p>',
  });

  console.error('Test email sent successfully to:', recipient);
}

main().catch((error) => {
  console.error('Failed to send test email:', error);
  process.exitCode = 1;
});