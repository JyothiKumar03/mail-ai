import type {
  Request as TRequest,
  Response as TResponse,
  NextFunction as TNextFunction
} from "express";

export function google_sync(
  _req: TRequest,
  _res: TResponse,
  next: TNextFunction
) {
  console.log("google_sync");
  next();
}
