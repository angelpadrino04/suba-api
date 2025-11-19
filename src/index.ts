import Fastify from "fastify";
import fastifyCors from "@fastify/cors";

import { route1, route2 } from "./route_simulation";

const fastify = Fastify({
  logger: true,
});

fastify.register(require("fastify-socket.io"), {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});
fastify.register(fastifyCors, {
  origin: "*",
  methods: ["GET", "POST"],
});

let currentPositionRoute1Index = 0;
let currentPositionRoute2Index = 0;
const activeConnections = new Set();

const broadcastPositionSimulation = () => {
  if (activeConnections.size == 0) return;

  if (currentPositionRoute1Index >= route1.length) {
    currentPositionRoute1Index = 0;
  }
  if (currentPositionRoute2Index >= route2.length) {
    currentPositionRoute2Index = 0;
  }

  const positionToSendRoute1 = route1[currentPositionRoute1Index];
  const positionToSendRoute2 = route2[currentPositionRoute2Index];

  const buses = [
    {
      id: "bus-1",
      coordinate: {
        lat: positionToSendRoute1[0],
        lng: positionToSendRoute1[1],
      },
    },
    {
      id: "bus-2",
      coordinate: {
        lat: positionToSendRoute2[0],
        lng: positionToSendRoute2[1],
      },
    },
  ];
  const data = JSON.stringify(buses);

  fastify.log.info(`Broadcasting position: ${data}`);

  activeConnections.forEach((socket: any) => {
    try {
      socket.send(data);
    } catch (error: any) {
      fastify.log.error(
        `Error sending data to client, removing: ${error.message}`
      );
      activeConnections.delete(socket);
    }
  });

  currentPositionRoute1Index++;
  currentPositionRoute2Index++;
};

setInterval(broadcastPositionSimulation, 2000);

fastify.ready((err) => {
  fastify.io.on("connect", (socket) =>
    console.log("Socket connected!", socket.id)
  );

  fastify.io.on("connection", (socket) => {
    console.log("New WebSocket connection:", socket.id);
    activeConnections.add(socket);

    fastify.io.on("disconnect", (reason) => {
      console.log(`Socket disconnected: ${socket.id}. Reason: ${reason}`);
      activeConnections.delete(socket);
    });

    broadcastPositionSimulation();
  });
});

fastify.get("/", async (request, reply) => {
  return { hello: "world" };
});

const build = async () => {
  try {
    await fastify.listen({ port: 3000, host: "0.0.0.0" });
    console.log(`Server listening on port 3000`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

build();
