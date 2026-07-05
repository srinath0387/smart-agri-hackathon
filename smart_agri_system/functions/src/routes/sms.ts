import express from "express";
import twilio from "twilio";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { phoneNumber, message } = req.body;

    if (!phoneNumber || !message) {
      return res.status(400).json({ error: "Phone number and message are required" });
    }

    // Mock SMS dispatch for hackathon demo
    console.log(`\n\n=== [DEMO] MOCK SMS DISPATCHED ===`);
    console.log(`To: ${phoneNumber}`);
    console.log(`Message: ${message}`);
    console.log(`==================================\n\n`);

    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Try sending via Twilio
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      try {
        const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
        const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
          body: `Smart Agri Alert:\n${message}`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: formattedPhone
        });
        console.log(`[TWILIO] Real SMS Alert sent to ${formattedPhone}`);
      } catch (e) {
        console.error("[TWILIO ERROR] Failed to send SMS:", e);
      }
    }

    return res.json({ success: true, message: "SMS dispatched successfully" });
  } catch (error) {
    console.error("SMS API Error:", error);
    return res.status(500).json({ error: "Failed to send SMS." });
  }
});

export default router;
