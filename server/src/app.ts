import express from "express";
import cors from "cors";
import { notFound, errorHandler } from "./middleware/errorHandler";
import { env } from "node:process";
import { notificationRouter } from "./routes/notification.routes";
export const app = express();
app.use("/api/notifications", notificationRouter);
app.use(notFound);
app.use(errorHandler);
