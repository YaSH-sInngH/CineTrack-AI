import { Pinecone } from '@pinecone-database/pinecone';
import dotenv from 'dotenv'
dotenv.config();

if(!process.env.PINECONE_API_KEY) {
    throw new Error("PINECONE_API_KEY is not defined in environment variables")
}
if(!process.env.PINECONE_INDEX_NAME) {
    throw new Error("PINECONE_API_KEY is not defined in environment variables")
}

export const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

export const getIndex = () => {
  return pinecone.index(process.env.PINECONE_INDEX_NAME!);
};

export const getUserNamespace = (userId: string): string => {
  return `user-${userId}`;
};

console.log('✅ Pinecone client initialized');