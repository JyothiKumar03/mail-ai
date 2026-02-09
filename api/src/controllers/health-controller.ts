import type { Request as TRequest, Response as TResponse } from "express";

export function get_health(_req: TRequest, res: TResponse) {
  res.json({ ok: true, timestamp: new Date().toISOString() });
}
