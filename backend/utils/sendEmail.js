const nodemailer = require('nodemailer');

// Creates the mail transporter.
// USE_ETHEREAL=true  -> fake test inbox (no Gmail needed, great for testing)
// USE_ETHEREAL=false -> real Gmail SMTP using an App Password
const createTransporter = async () => {
  if (process.env.USE_ETHEREAL === 'true') {
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass },
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465, // true only for port 465
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
};

// Sends an email and returns a preview URL when Ethereal is used
const sendEmail = async ({ to, subject, html }) => {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });

  if (process.env.USE_ETHEREAL === 'true') {
    // Open this link in the browser to see the email and click the reset link
    console.log('Ethereal preview URL:', nodemailer.getTestMessageUrl(info));
  }
  return info;
};

module.exports = sendEmail;