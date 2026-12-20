import { describe, expect, it } from 'vitest';

import { reminderEmail } from '../src/modules/reminders/email.templates';

describe('email templates', () => {
  it('escapes user-provided content in reminder HTML', () => {
    const mail = reminderEmail({
      userName: '<script>alert(1)</script>',
      name: '<img src=x onerror=alert(1)>',
      price: 499,
      currency: 'INR',
      daysBefore: 3,
      date: new Date('2027-01-15T00:00:00.000Z'),
      isTrial: false,
      appUrl: 'http://localhost:5173/app',
    });

    expect(mail.html).not.toContain('<script>');
    expect(mail.html).not.toContain('<img');
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).toContain('&lt;img');
  });
});