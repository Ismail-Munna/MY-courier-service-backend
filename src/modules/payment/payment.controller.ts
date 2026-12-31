import { Request, Response } from "express";
import { catchAsync } from "../../utils/catchAsync";
import { paymentService } from "./payment.service";
import { sendResponse } from "../../utils/sendResponse";

const initiatePayment = catchAsync(async (req: Request, res: Response) => {
  const result = await paymentService.initiatePaymentSession(
    req.user!,
    req.body.shipmentId
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment Link Has Been Created. Please Open The Browser",
    data: result,
  });
});

const verifyPayment = catchAsync(async (req: Request, res: Response) => {
  const sessionId = req.params.sessionId as string;
  if (!sessionId) {
    throw new Error("sessionId is required");
  }
  const result = await paymentService.verifyPaymentSession(sessionId);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment verified successfully",
    data: result,
  });
});

const stripeWebhookHandler = async (req: Request, res: Response) => {
  try {
    const signature = req.headers["stripe-signature"] as string;
    await paymentService.handleStripeWebhook(req.body, signature);
    res.status(200).json({ received: true });
  } catch (error: any) {
    res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Webhook Error",
    });
  }
};

export const getPaymentDetails = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (!id || Array.isArray(id)) {
    throw new Error("Shipment or Payment Id Is Required");
  }
  const result = await paymentService.getPaymentDetailsFromDB(id);
  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Payment Data Found",
    data: result,
  });
});

export const paymentController = {
  initiatePayment,
  verifyPayment,
  stripeWebhookHandler,
  getPaymentDetails,
};
