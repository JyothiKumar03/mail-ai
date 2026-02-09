import { Router as router_factory } from "express";

import { gmail_sync } from "../controllers/gmail/gmail-sync-controller";

const router = router_factory();

router.post("/", gmail_sync);

export default router;
