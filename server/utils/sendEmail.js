const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send an email
 * @param {Object} options - { to, subject, html, text }
 */
const sendEmail = async (options) => {
  // Skip email in development if credentials not configured
  if (process.env.NODE_ENV === 'development' && !process.env.EMAIL_USER) {
    console.log('📧 [DEV] Email would be sent to:', options.to);
    console.log('📧 [DEV] Subject:', options.subject);
    return { preview: 'Email skipped in dev mode — no credentials' };
  }

  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'Nutri-Assist <noreply@nutri-assist.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`📧 Email sent to ${options.to}: ${info.messageId}`);
  return info;
};

/**
 * Generate a styled HTML email for password reset
 */
const getPasswordResetEmailHtml = (name, resetUrl) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; background: #f0f4f0; padding: 20px; }
    .container { max-width: 600px; margin: auto; background: #fff; border-radius: 12px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #2E7D32, #43A047); color: white; padding: 30px; text-align: center; }
    .header h1 { margin: 0; font-size: 24px; }
    .body { padding: 30px; color: #333; }
    .button { display: inline-block; background: #2E7D32; color: white; padding: 14px 30px;
              border-radius: 8px; text-decoration: none; font-weight: bold; margin: 20px 0; }
    .footer { background: #f5f5f5; padding: 20px; text-align: center; color: #888; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🥗 Nutri-Assist</h1>
      <p>Password Reset Request</p>
    </div>
    <div class="body">
      <p>Hi <strong>${name}</strong>,</p>
      <p>You requested to reset your password. Click the button below to proceed:</p>
      <a href="${resetUrl}" class="button">Reset My Password</a>
      <p>This link will expire in <strong>10 minutes</strong>.</p>
      <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
    </div>
    <div class="footer">
      <p>&copy; ${new Date().getFullYear()} Nutri-Assist. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
`;

module.exports = { sendEmail, getPasswordResetEmailHtml };
