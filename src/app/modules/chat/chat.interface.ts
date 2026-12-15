export interface IChatPayload {
  question: string;
}

export interface IChunk {
  source: string;
  chunkIndex: number;
  content: string;
}

export interface IRetrievedChunk {
  source: string;
  content: string;
  similarity: number;
}