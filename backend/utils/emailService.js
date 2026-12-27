
const { google } = require("googleapis");
const nodemailer = require("nodemailer");

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET
);

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
});

const gmail = google.gmail({
  version: "v1",
  auth: oauth2Client,
});

const transporter = nodemailer.createTransport({
  streamTransport: true,
  buffer: true,
  newline: "unix",
});

const sendEmail = async ({ to, subject, text, html }) => {
  try {
    if (!process.env.GMAIL_USER) {
      throw new Error("GMAIL_USER is missing in .env");
    }

    const info = await transporter.sendMail({
      from: `"BookSphere" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    const rawMessage = Buffer.from(info.message).toString("base64url");

    const response = await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: rawMessage,
      },
    });

    console.log("Email sent successfully:", response.data.id);

    return response.data;
  } catch (error) {
    console.error("Email sending failed:", error.message);
    throw error;
  }
};

module.exports = { sendEmail };
