import dotenv from "dotenv";
import { createServer } from "http";
import { scanStocks } from "./scanner";
import { sendEmail } from "./mailer";

dotenv.config();

let running = false;

async function job() {
  console.log("NIFTY RSI scanner running...");

  const alerts = await scanStocks();
  await sendEmail(alerts);
  console.log(alerts.length > 0 ? `Email sent: ${alerts.join(", ")}` : "No alerts");

  console.log("NIFTY RSI scan finished");
}

const server = createServer((req:any, res:any) => {
  const path = (req.url ?? "/").split("?")[0];

  // Health check: does not start a scan
  if (path !== "/run") {
    res.writeHead(200).end("OK");
    return;
  }

  if (running) {
    res.writeHead(202).end("Scan already running");
    return;
  }

  // Reply immediately so the cron service does not time out
  running = true;
  res.writeHead(202).end("Scan started");

  job()
    .catch(err => console.error("Scan failed:", err))
    .finally(() => { running = false; });
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, "0.0.0.0", () => console.log(`Listening on port ${port}`));
