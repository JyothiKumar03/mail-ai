import { Router as router_factory } from "express";

import { callback_gmail } from "../controllers/gmail/callback-mail";
import { connect_mail_account } from "../controllers/gmail/connect-mail";
import { get_all_mails } from "../controllers/gmail/get-all-mails";
import { sync_past_mails } from "../controllers/gmail/sync-past-mails";

const router = router_factory();

router.get("/connect", connect_mail_account);
router.get("/callback", callback_gmail);
router.get("/mails", get_all_mails);
router.post("/sync-past", sync_past_mails);

export default router;
