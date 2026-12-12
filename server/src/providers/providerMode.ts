import { channel } from "node:diagnostics_channel";
import { redis } from "../lib/redis";
import type { Channel, ProviderMode } from "../schemas/notification.schema";

const key = (channel: Channel) => `provider:mode:${channel}`;

export async function getMode(channel: Channel): Promise<ProviderMode> {
  const value = await redis.get(key(channel));
  return (value as ProviderMode) ?? "HEALTHY";
}

export async function setMode(channel: Channel, mode: ProviderMode) {
  await redis.set(key(channel), mode);
}
