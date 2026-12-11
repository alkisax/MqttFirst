import { Aedes } from "aedes";
import { createServer } from "node:net";

// Δημιουργία του broker
const broker = await Aedes.createBroker();
// Δημιουργία TCP server
const server = createServer(broker.handle);

server.listen(1883, "127.0.0.1", () => {
  console.log("MQTT Broker running on port 1883");
});