import { Router } from "express";
import { chatController } from "./chat.controller";

const router = Router();

router.post("/message", chatController.sendMessage);
router.get("/history/:sessionId", chatController.getChatHistory);
router.delete("/history/:sessionId", chatController.clearChatHistory);

export const chatRoutes = router;