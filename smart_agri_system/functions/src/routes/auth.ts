import express from "express";
import twilio from "twilio";
import fs from "fs";
import path from "path";

const router = express.Router();
const profilesPath = path.join(__dirname, "../../profiles.json");

// Helper to read DB
const readProfileDB = () => {
  try {
    if (fs.existsSync(profilesPath)) {
      return JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
    }
  } catch (e) {
    console.error("Error reading profiles.json", e);
  }
  return {};
};

// Helper to write DB
const writeProfileDB = (data: any) => {
  fs.writeFileSync(profilesPath, JSON.stringify(data, null, 2));
};

// In-memory store for demo purposes (Phone -> OTP mapping)
const mockOtpDB: Record<string, string> = {};

router.post("/send-otp", async (req, res) => {
  let { phone } = req.body;
  
  if (!phone) {
    return res.status(400).json({ error: "Phone number is required." });
  }
  
  // Standardize phone
  phone = String(phone).replace(/\D/g, '');

  // Generate a random 4-digit OTP
  const otp = Math.floor(1000 + Math.random() * 9000).toString();
  
  // Store it (In production this would be in Redis or Firebase Auth)
  mockOtpDB[phone] = otp;

  console.log(`[DEMO] OTP for ${phone} is: ${otp}`);

  // Try sending via Twilio
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;
      const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      await client.messages.create({
        body: `Your Smart Agri login OTP is: ${otp}`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: formattedPhone
      });
      console.log(`[TWILIO] Real SMS OTP sent to ${formattedPhone}`);
    } catch (e) {
      console.error("[TWILIO ERROR] Failed to send SMS:", e);
    }
  }

  // We return the success response for the frontend
  return res.json({ 
    success: true, 
    message: "OTP sent successfully"
  });
});

router.post("/verify-otp", (req, res) => {
  let { phone, otp } = req.body;

  if (!phone || !otp) {
    return res.status(400).json({ error: "Phone and OTP are required." });
  }
  
  phone = String(phone).replace(/\D/g, '');

  const storedOtp = mockOtpDB[phone];

  if (storedOtp === otp) {
    // Clear the OTP
    delete mockOtpDB[phone];
    
    // Simulating Firebase Firestore check for existing user
    const db = readProfileDB();
    if (db[phone]) {
      return res.json({ 
        success: true, 
        message: "Login successful!", 
        isNewUser: false,
        user: { phone, ...db[phone] }
      });
    } else {
      return res.json({ 
        success: true, 
        message: "OTP Verified. Profile setup required.", 
        isNewUser: true 
      });
    }
  } else {
    return res.status(401).json({ error: "Invalid OTP. Please try again." });
  }
});

router.post("/profile", (req, res) => {
  let { phone, name, location } = req.body;

  if (!phone || !name || !location) {
    return res.status(400).json({ error: "Phone, name, and location are required." });
  }
  
  phone = String(phone).replace(/\D/g, '');

  // Simulating Firebase Firestore save
  const db = readProfileDB();
  db[phone] = { name, location };
  writeProfileDB(db);

  return res.json({
    success: true,
    user: { phone, name, location }
  });
});

export default router;
