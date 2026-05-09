const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");
const { createCanvas, loadImage } = require("canvas");
const nodemailer = require("nodemailer");

// Load Excel File
const workbook = XLSX.readFile("participants.xlsx");
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const participants = XLSX.utils.sheet_to_json(sheet);

// Email Configuration (Use a Gmail, Outlook, or any SMTP server)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "gdgocwowpune25@gmail.com",
    pass: "rqxm byax xukq vnfz",
  },
});

async function generateCertificate(name) {
  const width = 1200,
    height = 800;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");

  const template = await loadImage("attendee.png");
  ctx.drawImage(template, 0, 0, width, height);

  ctx.font = "50px Arial";
  ctx.fillStyle = "#000";
  ctx.textAlign = "left";

  const namePositionX = 60;
  const namePositionY = height / 2 + 50;
  ctx.fillText(name, namePositionX, namePositionY);

  const buffer = canvas.toBuffer("image/png");
  const filePath = `certificates/${name}_certificate.png`;
  fs.writeFileSync(filePath, buffer);

  return filePath;
}

async function sendEmail(name, email, certificatePath) {
  const bannerPath = path.join(__dirname, "Email_banner.png");

  const htmlBody = `
    <div style="margin-bottom: 20px;">
      <img src="cid:emailBannerTop" alt="GDGOC WOW Pune 2026" style="width: 100%; max-width: 720px; height: auto; display: block; border-radius: 8px;" />
    </div>
    <p>Dear ${name},</p>
    <p>Thank you for being a part of <strong>GDGOC WOW Pune 2026</strong>!</p>
    <p>
      Your presence added immense value to the event. It was truly a pleasure to have you with us on this journey of learning, collaboration, and innovation.
      We hope you walked away with fresh perspectives, meaningful connections, and insights that will inspire your future endeavors in tech.
    </p>
    <p><strong>Your Participation Certificate</strong></p>
    <p>
      As a token of our appreciation, your participation certificate is attached to this email.
      We hope it serves as a reminder of your commitment to growth and the community spirit we share.
    </p>
    <p><strong>Special Gift: Exclusive Offer from our Partners at Stepwik</strong></p>
    <p>
      We are excited to share a special gift from our speaker and partners at Stepwik.
      To help you continue your learning journey, you are receiving <strong>3 months of free Premium access</strong>!
    </p>
    <p><strong>How to redeem your access:</strong></p>
    <ul>
      <li>Visit <a href="https://stepwik.com" target="_blank" rel="noreferrer">stepwik.com</a> and sign up.</li>
      <li>Select the <strong>Individual Monthly Pro</strong> plan.</li>
      <li>Enter your billing details.</li>
    </ul>
    <div style="margin: 16px 0; padding: 14px 18px; border: 2px solid #111; background: #fff7d6; border-radius: 10px; display: inline-block;">
      On the checkout page, apply the coupon code: <strong style="font-size: 1.2em; letter-spacing: 1px;">WOWPUNE26</strong>
    </div>
    <p>
      This will unlock 3 months of Pro features for free.
      If you encounter any issues during the process, please reach out to their team at
      <a href="mailto:support@stepwik.com">support@stepwik.com</a>.
    </p>
    <p>
      Stay curious, keep building, and never stop pushing the boundaries of what is possible.
      We look forward to seeing you at our future events!
    </p>
    <p>Find your certificate attached.</p>
    <p>Best regards,<br />GDGOC WOW Pune 2026 Team</p>`;

  const mailOptions = {
    from: '"Google Developer Groups on Campus, Pune"',
    to: email,
    subject: "Thank You for Joining Us at GDGOC WOW Pune 2026!",
    text: `Dear ${name},\n\nThank you for being a part of GDGOC WOW Pune 2026!
\nYour participation certificate is attached.\n\nSpecial Gift: Exclusive Offer from our Partners at Stepwik\nVisit stepwik.com and sign up.\nIf you encounter any issues, reach out to support@stepwik.com.\nCoupon code: WOWPUNE26\n\nBest regards,\nGDGOC WOW Pune 2026 Team`,
    html: htmlBody,
    attachments: [
      {
        filename: "Email_banner.png",
        path: bannerPath,
        cid: "emailBannerTop",
      },
      {
        filename: `${name}_certificate.png`,
        path: certificatePath,
      },
    ],
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${name} (${email})`);
  } catch (error) {
    console.error(`Failed to send email to ${name}:`, error);
  }
}

// Process Each Participant
async function processCertificates() {
  for (let participant of participants) {
    const { Name, Email } = participant; // Ensure column names match the Excel file

    if (!Email) {
      console.log(`Skipping ${Name} (No Email Provided)`);
      continue;
    }

    const certificatePath = await generateCertificate(Name);
    console.log(`Certificate for ${Name} generated at ${certificatePath}`);

    await sendEmail(Name, Email, certificatePath);
  }
}

processCertificates();
