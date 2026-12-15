import { Router } from "express";
import { Role } from "../../../../generated/prisma/enums";
import { auth } from "../../middleware/checkAuth";
import { strictLimiter } from "../../middleware/strictLimiter";
import { validateRequest } from "../../middleware/validateRequest";
import { chatController } from "./chat.controller";
import { chatValidation } from "./chat.validation";

const router = Router();

router.post("/ingest", auth(Role.ADMIN), chatController.ingest);
router.post("/", strictLimiter, validateRequest(chatValidation.ChatSchema), chatController.ask);

export const chatRouter = router;