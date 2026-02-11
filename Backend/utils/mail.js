import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '465', 10),
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

export const sendMail = async ({ to, subject, text, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('EMAIL_USER or EMAIL_PASS not set – mail will not be sent')
    return { messageId: 'no-env' }
  }
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || `"Food Delivery" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text: text || undefined,
    html: html || undefined,
  })
  return info
}

export default transporter
