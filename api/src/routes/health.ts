import { Router as router_factory } from "express";

import { get_health } from "../controllers/health-controller";

const router = router_factory();

router.get("/", get_health);

export default router;
