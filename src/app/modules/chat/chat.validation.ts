import { z } from "zod";

const ChatSchema = z.object({
  question: z
    .string({ error: "Question is required" })
    .trim()
    .min(2, "Question is too short")
    .max(500, "Question must be 500 characters or fewer"),
});

export const chatValidation = { ChatSchema };