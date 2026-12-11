// backend\src\server.ts
import http from "node:http";
import { app } from "./app.js";
import { initMqtt } from "./mqtt/broker.js";
import { consts } from "./constants/constants.js";

const main = async () => {
  const server = http.createServer(app);

  await initMqtt();

  server.listen(consts.PORT, consts.HOST, () => {
    console.log(`HTTP Server running on port ${consts.PORT}`);
  });
};

main().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
