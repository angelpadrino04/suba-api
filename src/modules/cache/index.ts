import { createAdapter } from "@socket.io/redis-adapter";
import Redis from "ioredis";

const REDIS_HOST = "localhost";
const REDIS_PORT = 6379;

export const pubClient = new Redis({ host: REDIS_HOST, port: REDIS_PORT });
export const subClient = pubClient.duplicate();

export const redisAdapter = createAdapter(pubClient, subClient);
