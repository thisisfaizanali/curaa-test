import { MaxRetriesPerRequestError, Redis } from "ioredis";
import { env } from "../config/env";

export const redisConnection = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  MaxRetriesPerRequestError: null,
};

export const redis = new Redis(redisConnection);
