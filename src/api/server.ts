import Fastify from "fastify";

export async function buildServer() {
  const fastify = Fastify({
    logger: {
      transport: {
        target: "pino-pretty",
        options: {
          translateTime: "HH:MM:ss Z",
          ignore: "pid,hostname",
        },
      },
    },
  });

  fastify.register(require("fastify-socket.io"), {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  fastify.register(require("@fastify/cors"), {
    origin: "*",
    methods: ["GET", "POST"],
  });

  fastify.register(require("./broadcastBusesPositionSimulation"));

  fastify.get("/", async (request, reply) => {
    return { hello: "world" };
  });

  await fastify.ready();

  return fastify;
}
