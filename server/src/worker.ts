import { Worker, type Job } from "bullmq";
import { prisma } from "./lib/prisma";
import { redisConnection } from "./lib/redis";
import { NOTIFICATION_QUEUE } from "./queue/notificationQueue";
import { sendViaProvider } from "./providers/mockProvider";
import type { Channel } from "./schemas/notification.schema";

async function send(
  n: { id: number; recipient: string; message: string },
  channel: Channel,
  attemptNumber: number,
  isFallback: boolean,
) {
  const start = Date.now();
  let error: string | null = null;

  try {
    await sendViaProvider(channel, n.recipient, n.message);
  } catch (e) {
    error = (e as Error).message;
  }

  await prisma.deliveryAttempt.create({
    data: {
      notificationId: n.id,
      channel,
      attemptNumber,
      isFallback,
      status: error ? "FAILED" : "SUCCESS",
      latencyMs: Date.now() - start,
      errorMessage: error,
    },
  });
  return error;
}

async function processJob(job: Job) {
  const n = await prisma.notification.findUnique({
    where: { id: job.data.notificationId },
  });
  if (!n || n.status === "CANCELLED" || n.status === "SENT") return;
  await prisma.notification.update({
    where: { id: n.id },
    data: { status: "PROCESSING" },
  });
  const attempt = job.attemptsMade + 1;

  let error = await send(n, n.primaryChannel, attempt, false);
  if (!error) {
    await prisma.notification.update({
      where: { id: n.id },
      data: {
        status: "SENT",
        deliveredChannel: n.primaryChannel,
        sentAt: new Date(),
      },
    });
    return;
  }

  if (attempt < 3) throw new Error(error);

  if (n.fallbackChannel) {
    error = await send(n, n.fallbackChannel, attempt + 1, true);
    if (!error) {
      await prisma.notification.update({
        where: { id: n.id },
        data: {
          status: "SENT",
          deliveredChannel: n.fallbackChannel,
          sentAt: new Date(),
        },
      });
      return;
    }
  }

  await prisma.notification.update({
    where: { id: n.id },
    data: {
      status: "FAILED",
      lastError: error,
    },
  });
  throw new Error(error);
}

new Worker(NOTIFICATION_QUEUE, processJob, {
  connection: redisConnection,
  concurrency: 5,
  limiter: { max: 5, duration: 1000 },
});

console.log("[worker] running");
