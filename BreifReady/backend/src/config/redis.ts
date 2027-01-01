import Redis from "ioredis";
import { env } from "./environment";

let redisClient: Redis | null = null;

export function getRedisClient(): Redis {
  if (!env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured");
  }

  if (!redisClient) {
    redisClient = new Redis(env.REDIS_URL, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });

    redisClient.on("error", (err) => {
      console.error("Redis connection error:", err);
    });
  }

  return redisClient;
}

export async function checkRedisHealth(): Promise<boolean> {
  if (!env.REDIS_URL) return false;
  const client = getRedisClient();
  if (client.status === "wait") {
    await client.connect();
  }
  const pong = await client.ping();
  return pong === "PONG";
}

export async function closeRedisClient(): Promise<void> {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
}