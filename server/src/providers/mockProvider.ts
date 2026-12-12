import { getMode } from "./providerMode";
import type { Channel } from "../schemas/notification.schema";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function sendViaProvider(
  channel: Channel,
  recipient: string,
  message: string,
) {
  const mode = await getMode(channel);

  if (mode == "FAIL_503") {
    await sleep(100);
    throw new Error(`${channel} provider : 503 service unavailabel`);
  }

  await sleep(mode === "SLOW" ? 2500 : 300);
  console.log(`[${channel}] sent to ${recipient} : ${message}`);
}
