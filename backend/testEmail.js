require("dotenv").config();

const { sendEmail } = require("./utils/emailService");

const testEmail = async () => {
  try {
    await sendEmail({
      to: process.env.GMAIL_USER,
      subject: "BookSphere Email Test",
      text: "Congratulations! Your BookSphere Gmail email service is working successfully."
    });

    console.log("TEST EMAIL SENT SUCCESSFULLY!");
  } catch (error) {
    console.error("EMAIL TEST FAILED:", error.message);
  }
};

testEmail();