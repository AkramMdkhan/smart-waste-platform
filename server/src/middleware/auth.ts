import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import mongoose from "mongoose";
import { AppError } from "./error.js";

export type Role = "admin" | "operator" | "customer";

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; name: string; email: string; role: Role };
    }
  }
}

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

async function getUserId(token: string) {
  const clientUrl = process.env.CLIENT_URL!;
  jwks ??= createRemoteJWKSet(new URL(`${clientUrl}/api/auth/jwks`));

  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: clientUrl,
      audience: clientUrl,
    });
    return payload.sub!;
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const [type, token] = req.headers.authorization?.split(" ") ?? [];

  if (type !== "Bearer" || !token) {
    throw new AppError(401, "Please log in");
  }

  const id = await getUserId(token);

  // read from the database, so deactivation works immediately
  const user = await mongoose.connection.db!
    .collection("user")
    .findOne({ _id: new mongoose.Types.ObjectId(id) });

  if (!user) throw new AppError(401, "User not found");
  if (user.isActive === false) throw new AppError(403, "Account is deactivated");

  req.user = { id, name: user.name, email: user.email, role: user.role };
  next();
};

export const requireRole =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError(403, "You are not allowed to do this");
    }
    next();
  };