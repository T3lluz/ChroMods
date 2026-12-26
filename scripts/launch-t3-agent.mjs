import fs from "node:fs";
import { pathToFileURL } from "node:url";

export async function launchT3Agent(request, webhookUrl, fetchImpl = fetch) {
  if (!webhookUrl) throw new Error("T3_WEBHOOK_URL is missing");
  if (!request) throw new Error("Missing T3 Code request");

  // The URL is a bearer secret. Keep it out of redirects, logs and error messages.
  let response;
  try {
    response = await fetchImpl(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
      redirect: "error",
      signal: AbortSignal.timeout(30000),
    });
  } catch {
    throw new Error("Could not reach the T3 Code webhook");
  }
  if (!response.ok) throw new Error(`T3 Code rejected the webhook (HTTP ${response.status})`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { request } = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  await launchT3Agent(request, process.env.T3_WEBHOOK_URL);
}
