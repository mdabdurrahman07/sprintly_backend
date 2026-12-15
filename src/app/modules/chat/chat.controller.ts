import type { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { chatService } from "./chat.service";

const ingest = catchAsync(async (_req: Request, res: Response) => {
  const result = await chatService.ingestDocuments();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data: result,
    message: "",
  });
});

const ask = catchAsync(async (req: Request, res: Response) => {
  const result = await chatService.askQuestion(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    data: result,
    message: "",
  });
});

export const chatController = { ingest, ask };
