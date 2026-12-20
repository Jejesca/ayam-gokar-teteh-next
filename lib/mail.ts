import nodemailer from 'nodemailer';

export async function sendResetCode(email: string, code: string): Promise<void> {
  const host = process.env.MAIL_HOST ?? '127.0.0.1';
  const port = Number(process.env.MAIL_PORT ?? 2525);
  const user = process.env.MAIL_USERNAME;
  const pass = process.env.MAIL_PASSWORD;

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    ...(user && user !== 'null' && pass && pass !== 'null' ? { auth: { user, pass } } : {}),
  });

  await transport.sendMail({
    from: process.env.MAIL_FROM_ADDRESS ?? 'admin@ayamgokarteteh.test',
    to: email,
    subject: 'Kode pemulihan kata sandi admin',
    text: `Kode pemulihan Anda: ${code}. Berlaku 10 menit.`,
  });
}
