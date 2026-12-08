import { waitUntil } from "@vercel/functions";
import { scanStocks } from "../src/scanner";
import { sendEmail } from "../src/mailer";

async function job() {
  console.log("NIFTY RSI scanner running...");
  const alerts = await scanStocks();
  await sendEmail(alerts);
  console.log(alerts.length > 0 ? `Email sent: ${alerts.join(", ")}` : "No alerts");
  console.log("NIFTY RSI scan finished");
}

export default function handler(req: any, res: any) {
  // Optional protection: set CRON_SECRET and call /api/run?key=<secret>
  const secret = process.env.CRON_SECRET;
  if (secret && req.query.key !== secret) {
    res.status(401).send("Unauthorized");
    return;
  }

  // Keeps the function alive after replying, up to maxDuration
  waitUntil(job().catch(err => console.error("Scan failed:", err)));
  res.status(202).send("Scan started");
}
