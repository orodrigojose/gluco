import { app } from "./app";

const PORT = 3000;

const start = async () => {
  try {
    await app.listen({ port: PORT, host: "0.0.0.0" });
  } catch (err) {
    app.log.error(err);
    process.exitCode = 1;
  }
};

const shutdown = async () => {
  try {
    await app.close();
  } catch (error) {
    app.log.error(error, "Failed to close webhook cleanly");
    process.exitCode = 1;
  }
};

process.once("SIGINT", () => void shutdown());
process.once("SIGTERM", () => void shutdown());

void start();
