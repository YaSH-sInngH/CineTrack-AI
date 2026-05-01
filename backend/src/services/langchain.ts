import { ChatOpenAI } from '@langchain/openai';
import { OpenAIEmbeddings } from '@langchain/openai';

if (!process.env.OPENAI_API_KEY) {
  throw new Error('OPENAI_API_KEY must be defined in .env');
}

const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || 'gpt-4o-mini';
const EMBEDDING_MODEL = process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small';

// Chat model for LangChain
export const chatModel = new ChatOpenAI({
  modelName: CHAT_MODEL,
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

// Embeddings for LangChain
export const embeddings = new OpenAIEmbeddings({
  modelName: EMBEDDING_MODEL,
  openAIApiKey: process.env.OPENAI_API_KEY,
});

console.log('✅ LangChain configured with OpenAI');