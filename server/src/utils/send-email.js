import { emailTemplates } from './email-template.js';
import transporter, { accountEmail } from '../config/nodemailer.js';
import dayjs from 'dayjs';

export const sendreminderEmail = async ({ to, daysBefore, subscription }) => {
    if (!to || !daysBefore || !subscription) {
        throw new Error('Missing required parameters');
    }

    const template = emailTemplates.find(
        (t) => t.daysBefore === daysBefore
    );

    if (!template) {
        throw new Error('Invalid reminder duration');
    }

    const mailInfo = {
        userName: subscription.user.name,
        subscriptionName: subscription.name,
        renewalDate: dayjs(subscription.renewalDate).format('MMMM D, YYYY'),
        planName: subscription.name,
        price: `${subscription.currency} ${subscription.price} ${subscription.frequency}`,
        paymentMethod: subscription.paymentMethod,
    };

    const message = template.generateBody(mailInfo);
    const subject = template.generateSubject(mailInfo);

    const mailOptions = {
        from: accountEmail,
        to,
        subject,
        html: message,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log('Email sent:', info.messageId);

    return info;
};
