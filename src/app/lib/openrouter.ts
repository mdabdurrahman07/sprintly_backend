import type { AIMessage } from "@langchain/core/messages";
import { RunnableLambda } from "@langchain/core/runnables";
import { ChatOpenAI } from "@langchain/openai";
import {config} from "../config";

// Free models change often: check https://openrouter.ai/collections/free-models
const [PRIMARY, ...BACKUPS] = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-lightning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
] as const;

const requireText = RunnableLambda.from((message: AIMessage) => {
  const answer = message.text.trim();
  if (!answer) throw new Error("Empty completion");
  return { answer, model: String(message.response_metadata.model_name ?? "unknown") };
});

const createChain = (model: string, models?: string[]) =>
  new ChatOpenAI({
    model,
    apiKey: config.openrouter_api_key,
    configuration: { baseURL: "https://openrouter.ai/api/v1" },
    temperature: 0.2,
    maxTokens: 1500, // leaves room for models that reason before answering
    maxRetries: 2, // retries use up the free daily quota
    timeout: 30_000,
    ...(models && { modelKwargs: { models } }), // OpenRouter server-side fallback
  }).pipe(requireText);

// Last resort: let OpenRouter pick any available free model
export const chatChain = createChain(PRIMARY, [PRIMARY, ...BACKUPS]).withFallbacks([
  createChain("openrouter/free"),
]);