const nodemailer = require('nodemailer');

// Sends an email using the first available method:
// 1. Brevo HTTP API (BREVO_API_KEY set)  -> works on Render free tier (HTTPS, port 443)
// 2. Ethereal test inbox (USE_ETHEREAL=true) -> fake inbox, preview link printed in terminal
// 3. Gmail / any SMTP server -> works locally or on paid hosting

// Option 1: Brevo REST API
const sendWithBrevo = async ({ to, subject, html }) => {
  // Sender must be a verified sender in your Brevo account
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': process.env.BREVO_API_KEY,
      'Content-Type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: { name: process.env.MAIL_SENDER_NAME || 'Support', email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    const error = new Error(`Brevo API error ${response.status}: ${errorText}`);
    error.code = 'EAUTH_API';
    throw error;
  }
};

// Option 2 and 3: nodemailer (Ethereal or SMTP)
const sendWithNodemailer = async ({ to, subject, html }) => {
  let transporter;

  if (process.env.USE_ETHEREAL === 'true') {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465, // true only for port 465
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }

  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });

  if (process.env.USE_ETHEREAL === 'true') {
    console.log('Ethereal preview URL:', nodemailer.getTestMessageUrl(info));
  }
};

const sendEmail = async (options) => {
  if (process.env.BREVO_API_KEY) return sendWithBrevo(options);
  return sendWithNodemailer(options);
};

module.exports = sendEmail;