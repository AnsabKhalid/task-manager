import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

let transporter = null;

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;

if (emailUser && emailPass) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: Number(process.env.EMAIL_PORT) || 465,
    secure: process.env.EMAIL_SECURE !== "false",
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });
} else {
  console.warn(
    "[EmailService] EMAIL_USER or EMAIL_PASS not set. Password reset emails will be logged instead of sent."
  );
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  const subject = "Password Reset Request";
  const html = `
    <p>Hello ${name || "there"},</p>
    <p>You (or someone else) requested a password reset for your account.</p>
    <p>Click the link below to set a new password. This link will expire in 15 minutes.</p>
    <p><a href="${resetUrl}">${resetUrl}</a></p>
    <p>If you didn't request this, you can safely ignore this email.</p>
  `;

  if (!transporter) {
    console.log(`[Password Reset Email to ${to}] ${resetUrl}`);
    return;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || emailUser,
    to,
    subject,
    html,
  });
}
