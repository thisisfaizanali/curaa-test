import { prisma } from "../lib/prisma";
import { enqueueNotification } from "../queue/notificationQueue";
import type { CreateNotificationSchema } from "../schemas/notification.schema";

export async function CreateNotification(input: CreateNotificationSchema) {
  const delayMs = input.delaySeconds * 1000;

  const notification = await prisma.notification.create({
    data: {
      recipient: input.recipient,
      message: input.message,
      primaryChannel: input.primaryChannel,
      fallbackChannel: input.fallbackChannel ?? null,
      scheduledAt: new Date(Date.now() + delayMs),
    },
  });
  await enqueueNotification(notification.id, delayMs);

  return notification;
}
