import { Router as router_factory } from "express";

import google_sync_router from "./google-sync";
import gmail_router from "./gmail";
import health_router from "./health";

const router = router_factory();

router.use("/health", health_router);
router.use("/google-sync", google_sync_router);
router.use("/gmail", gmail_router);

export default router;
