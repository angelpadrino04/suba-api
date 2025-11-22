import { buildServer } from "./server";

export async function startApi() {
  const app = await buildServer();

  app.listen({ port: 3000, host: "0.0.0.0" }, (err, address) => {
    if (err) {
      app.log.error(err);
      process.exit(1);
    }
    app.log.info(`Server listening at ${address}`);
  });
}
