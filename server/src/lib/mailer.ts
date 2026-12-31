import nodemailer, { type Transporter } from 'nodemailer';

import { env, features } from '../config/env';
import { logger } from '../core/logger';

let transporter: Transporter | undefined;

export async function sendMail(msg: {
  to: string;
  subject: string;
  html: string;
  text: string;
}) {
  if (!features.email) {
    logger.warn(
      { subject: msg.subject },
      'email is not configured, skipping',
    );
    return;
  }

  transporter ??= nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: env.EMAIL_USER,
      pass: env.EMAIL_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: '"Tallyo - Subscription Tracker" <' + env.EMAIL_USER + '>',
    ...msg,
  });
}