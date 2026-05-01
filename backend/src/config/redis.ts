import { Redis } from '@upstash/redis'
import dotenv from 'dotenv';
dotenv.config();

if(!process.env.REDIS_URL || !process.env.REDIS_TOKEN) {
    throw new Error("Redis URL or Token is not defined in environment variables")
}

export const redis = new Redis({
  url: process.env.REDIS_URL,
  token: process.env.REDIS_TOKEN,
})

export const SESSION_TTL = parseInt(process.env.SESSION_TTL || '1800');

export const getSessionKey = (userId: string): string => {
  return `session:${userId}`;
};

console.log('✅ Redis client initialized')