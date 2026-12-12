import { RedisRelayBackend } from "bullmq";
import { NextFunction, Request } from "express";
import { Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/client";
import { Prisma } from "@prisma/client/extension";
// this is for the unkown route that:
export function notFound(req: Request, res: Response) {
  res
    .status(404)
    .json({ error: { message: `Route not found:${req.method} ${req.path}` } });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  // our own errors like notification not cancellable
  if (err instanceof AppError) {
    return res
      .status(err.statusCode)
      .json({ error: { message: err.message, details: err.details } });
  }

  // zod validation Error
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      path: i.path.join("."),
      message: i.message,
    }));
    return res
      .status(400)
      .json({ error: { message: "Validation failed", details } });
  }

  // json body malformed
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ error: { message: "Invalid JSON body" } });
  }

  // known prisma errors
  if (err instanceof PrismaClientKnownRequestError) {
    if (err.code === "P2002")
      return res.status(409).json({
        error: {
          message: "No duplicate value",
        },
      });
    if (err.code === "P2025")
      return res.status(409).json({
        error: {
          message: "record is not found",
        },
      });
    if (err.code === "P2003")
      return res.status(409).json({
        error: {
          message: "reference error",
        },
      });
  }
  // other errors :
  console.error("[unhandled]", err);
  return res.status(500).json({ error: { message: "Internal server error" } });
}
