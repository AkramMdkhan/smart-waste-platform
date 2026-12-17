import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import { MulterError } from "multer";
import { ZodError } from "zod";

export class AppError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const notFound: RequestHandler = (req, _res, next) => {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let status = 500;
  let message = "Something went wrong";

  if (error instanceof AppError) {
    status = error.status;
    message = error.message;
  } else if (error instanceof ZodError) {
    status = 400;
    message = error.issues[0]?.message ?? "Invalid input";
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 400;
    message = error.message;
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400;
    message = `Invalid ${error.path}`;
  } else if (error instanceof MulterError) {
    status = 400;
    message = error.message;
  } else if (error?.code === 11000) {
    status = 409;
    message = "This record already exists";
  } else if (error?.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON";
  }

  if (status === 500) {
    console.error(error);
  }

  res.status(status).json({ success: false, data: null, message });
};