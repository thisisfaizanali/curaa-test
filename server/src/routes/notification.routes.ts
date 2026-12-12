import { Router } from "express";
import {
  createNotificationSchema,
  CreateNotificationSchema,
} from "../schemas/notification.schema";
import { CreateNotification } from "../services/notification.service";

export const notificationRouter = Router();

notificationRouter.post("/", async (req, res) => {
  const input = createNotificationSchema.parse(req.body);
  const notification = await CreateNotification(input);
  res.status(202).json({ data: notification });
});
