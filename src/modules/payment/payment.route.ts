import { Router } from "express";
import { paymentController } from "./payment.controller";
import { Role } from "../../lib/prisma";
import { auth } from "../../middlewares/auth";

const router = Router();

router.post(
  "/initiate",
  auth(Role.CUSTOMER, Role.ADMIN),
  paymentController.initiatePayment
);

router.get("/verify/:sessionId", paymentController.verifyPayment);
router.get("/verify-session/:sessionId", paymentController.verifyPayment);
router.get("/:id", paymentController.getPaymentDetails);

export const paymentRoutes = router;
