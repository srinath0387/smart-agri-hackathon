import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import advisoryRouter from "./src/routes/advisory";
import visionRouter from "./src/routes/vision";
import cropsRouter from "./src/routes/crops";
import authRouter from "./src/routes/auth";
import smsRouter from "./src/routes/sms";

dotenv.config();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use("/smart-agri-system/us-central1/api/auth", authRouter);
app.use("/smart-agri-system/us-central1/api/advisory", advisoryRouter);
app.use("/smart-agri-system/us-central1/api/vision", visionRouter);
app.use("/smart-agri-system/us-central1/api/crops", cropsRouter);
app.use("/smart-agri-system/us-central1/api/sms", smsRouter);

const PORT = 5001;

app.listen(PORT, () => {
    console.log(`Live backend API started on http://127.0.0.1:${PORT}`);
});
