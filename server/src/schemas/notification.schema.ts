import { z } from "zod";

// shared enums :
export const channelEnum = z.enum(["EMAIL", "SMS"]);
export const statusEnum = z.enum([
  "SCHEDULED",
  "PROCESING",
  "SENT",
  "FAILED",
  "CANCELLED",
]);
export const providerModeEnum = z.enum(["HEALTHY", "SLOW", "FAIL_503"]);

// POST api/notifications/body

export const createNotificationSchema = z
  .object({
    recipient: z.string().trim().min(1, "recipeint is rquired").max(255),
    message: z.string().trim().min(1, "Message is not required").max(1000),
    primaryChannel: channelEnum,
    fallbackChannel: channelEnum.nullish(),
    delaySeconds: z.number().int().min(0).max(3600).default(0),
  })

  .refine((d) => !d.fallbackChannel || d.fallbackChannel !== d.primaryChannel, {
    message: "Fallback channel must differ from primary channel",
    path: ["fallbackChannel"],
  });

export const rescheduleSchema = z.object({
  delaySeconds: z.number().int().min(1).max(3600),
});

export const listQuerySchema = z.object({
  status: statusEnum.optional(),
  channel: channelEnum.optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const providerModeSchema = z.object({
  mode: providerModeEnum,
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export type CreateNotificationSchema = z.infer<typeof createNotificationSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
export type Channel = z.infer<typeof channelEnum>;
export type ProviderMode = z.infer<typeof providerModeEnum>;
