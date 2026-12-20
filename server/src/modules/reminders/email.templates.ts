import { dayjs } from '../../core/date';

const esc = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const money = (n: number, currency: string) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(n);

const day = (d: Date) => dayjs.utc(d).format('D MMM YYYY');

function layout(
  title: string,
  bodyHtml: string,
  cta: { label: string; url: string },
) {
  return `<!doctype html><html><body style='margin:0;background:#FBE4D8;font-family:Arial,sans-serif;color:#190019'>
<table width='100%' cellpadding='0' cellspacing='0'><tr><td align='center' style='padding:24px'>
<table width='520' cellpadding='0' cellspacing='0' style='max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden'>
<tr><td style='background:#522B5B;color:#FBE4D8;padding:20px 28px;font-size:18px;font-weight:bold'>Subscription Tracker</td></tr>
<tr><td style='padding:28px'><h1 style='margin:0 0 12px;font-size:20px'>${esc(title)}</h1>${bodyHtml}
<p style='margin:24px 0 0'><a href='${esc(cta.url)}' style='background:#854F6C;color:#FBE4D8;padding:12px 20px;border-radius:999px;text-decoration:none;display:inline-block'>${esc(cta.label)}</a>
</p></td></tr>
</table></td></tr></table></body></html>`;
}

export interface ReminderInput {
  userName: string;
  name: string;
  price: number;
  currency: string;
  daysBefore: number;
  date: Date;
  isTrial: boolean;
  appUrl: string;
}

export function reminderEmail(i: ReminderInput) {
  const when =
    i.daysBefore === 1 ? 'tomorrow' : 'in ' + i.daysBefore + ' days';

  const title = i.isTrial
    ? 'Your ' + i.name + ' trial ends ' + when
    : i.name + ' renews ' + when;

  const line = i.isTrial
    ? 'Your free trial ends on ' +
      day(i.date) +
      '. After that you will be charged ' +
      money(i.price, i.currency) +
      '. Cancel before then if you do not want to continue.'
    : money(i.price, i.currency) +
      ' will be charged on ' +
      day(i.date) +
      '.';

  return {
    subject: title,
    text:
      'Hi ' +
      i.userName +
      ', ' +
      line +
      ' Open your dashboard: ' +
      i.appUrl,
    html: layout(
      title,
      `<p style='margin:0 0 8px'>Hi ${esc(i.userName)},</p>
<p style='margin:0'>${esc(line)}</p>`,
      { label: 'Open dashboard', url: i.appUrl },
    ),
  };
}

export function budgetEmail(i: {
  userName: string;
  spent: number;
  budget: number;
  currency: string;
  appUrl: string;
}) {
  const title = 'You are over your monthly budget';

  const line =
    'Your subscriptions cost ' +
    money(i.spent, i.currency) +
    ' a month, above your limit of ' +
    money(i.budget, i.currency) +
    '.';

  return {
    subject: title,
    text:
      'Hi ' +
      i.userName +
      ', ' +
      line +
      ' Review them: ' +
      i.appUrl,
    html: layout(
      title,
      `<p style='margin:0 0 8px'>Hi ${esc(i.userName)},</p>
<p style='margin:0'>${esc(line)}</p>`,
      { label: 'Review subscriptions', url: i.appUrl },
    ),
  };
}