import { Queue } from "bullmq";
import { redisConnection } from "../lib/redis";

export const NOTIFICATION_QUEUE = "notifications";

export type NotificationJobData = { notificationId: number };

export const notificationQueue = new Queue<NotificationJobData>(
  NOTIFICATION_QUEUE,
  {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 1000 },
      removeOnComplete: { count: 1000 },
      removeOnFail: { count: 1000 },
    },
  },
);

export const jobIdFor = (notificationId: number) => `notif-${notificationId}`;

export async function enqueueNotification(
  notificationId: number,
  delayMs: number,
) {
  await notificationQueue.add(
    "deliver",
    { notificationId },
    { jobId: jobIdFor(notificationId), delay: delayMs },
  );
}
