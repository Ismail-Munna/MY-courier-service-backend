import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { chatService } from "./chat.service";
import { IChatResponse } from "./chat.interface";


const sendMessage = catchAsync(async (req: Request, res: Response) => {
  const { message, sessionId } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return sendResponse(res, {
      statusCode: httpStatus.BAD_REQUEST,
      success: false,
      message: "Message is required and cannot be empty",
      data: null,
    });
  }

  const result: IChatResponse = await chatService.sendChatMessage({
    message: message.trim(),
    sessionId: typeof sessionId === "string" && sessionId.trim() ? sessionId.trim() : undefined,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Chat response generated successfully",
    data: result,
  });
});


const getChatHistory = catchAsync(async (req: Request, res: Response) => {
  const { sessionId } = req.params;

  if (!sessionId || Array.isArray(sessionId)) {
    return sendResponse(res, {
      statusCode: httpStatus.BAD_REQUEST,
      success: false,
      message: "Valid sessionId is required",
      data: null,
    });
  }

  const history = await chatService.getHistory(sessionId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Chat history retrieved successfully",
    data: {
      sessionId,
      history,
    },
  });
});


const clearChatHistory = catchAsync(async (req: Request, res: Response) => {
  const { sessionId } = req.params;

  if (!sessionId || Array.isArray(sessionId)) {
    return sendResponse(res, {
      statusCode: httpStatus.BAD_REQUEST,
      success: false,
      message: "Valid sessionId is required",
      data: null,
    });
  }

  await chatService.clearChatHistory(sessionId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Chat session cleared successfully",
    data: {
      sessionId,
      cleared: true,
    },
  });
});

export const chatController = {
  sendMessage,
  getChatHistory,
  clearChatHistory,
};