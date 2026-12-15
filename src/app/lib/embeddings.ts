import { OpenAIEmbeddings } from "@langchain/openai";
import { config } from "../config";


export type Embedder = {
  id: string;
  embedDocuments: (texts: string[]) => Promise<number[][]>;
  embedQuery: (text: string) => Promise<number[]>;
};

const REMOTE_MODEL = config.remote_embeddings
const LOCAL_MODEL = config.local_embeddings

const remoteClient = new OpenAIEmbeddings({
  model: REMOTE_MODEL,
  apiKey: config.openrouter_api_key,
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  encodingFormat: "float",
  batchSize: 32,
  stripNewLines: false,
  maxRetries: 3,
  timeout: 20_000,
});

// Nemotron expects different prefixes for stored text and search queries
const remoteEmbedder: Embedder = {
  id: REMOTE_MODEL,
  embedDocuments: (texts) => remoteClient.embedDocuments(texts.map((t) => `passage: ${t}`)),
  embedQuery: (text) => remoteClient.embedQuery(`query: ${text}`),
};

// Loaded on first use so it costs no memory unless needed
let extractorPromise: Promise<any> | null = null;

const getExtractor = () => {
  extractorPromise ??= import("@huggingface/transformers")
    .then(({ pipeline }) => pipeline("feature-extraction", LOCAL_MODEL, { dtype: "q8" }))
    .catch((err) => {
      extractorPromise = null; // allow a retry
      throw err;
    });
  return extractorPromise;
};

const embedLocal = async (texts: string[]): Promise<number[][]> => {
  const extractor = await getExtractor();
  const vectors: number[][] = [];
  for (let i = 0; i < texts.length; i += 16) {
    const output = await extractor(texts.slice(i, i + 16), { pooling: "cls", normalize: true });
    vectors.push(...output.tolist());
  }
  return vectors;
};

const localEmbedder: Embedder = {
  id: LOCAL_MODEL,
  embedDocuments: embedLocal,
  embedQuery: async (text) => (await embedLocal([text]))[0]!,
};

// Order = priority at query time
export const embedders: Embedder[] = config.local_embeddings
  ? [remoteEmbedder, localEmbedder]
  : [remoteEmbedder];