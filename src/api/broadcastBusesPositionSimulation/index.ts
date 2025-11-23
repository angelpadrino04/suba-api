import { FastifyInstance } from "fastify";
import { route1, route2 } from "./route_simulation";

let currentPositionRoute1Index = 0;
let currentPositionRoute2Index = 0;

export default async (fastify: FastifyInstance) => {
  function broadcastPositionSimulation() {
    if (fastify.io.sockets.sockets.size === 0) return;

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

    //TODO: add
    fastify.io.emit("message", buses);

    currentPositionRoute1Index++;
    currentPositionRoute2Index++;
  }

  fastify.io.on("connection", (socket) => {
    fastify.log.info(`Socket connected: ${socket.id}`);
    socket.on("subscribe_to_route", (routeId) => {
      if (["route-1", "route-2"].includes(routeId)) {
        socket.join(routeId);
        fastify.log.info(`Socket ${socket.id} joined room: ${routeId}`);
      }
    });
  });

  setInterval(() => {
    broadcastPositionSimulation();
  }, 1000);
};
