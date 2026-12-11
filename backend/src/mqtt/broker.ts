// backend\src\mqtt\broker.ts
import { Aedes } from "aedes";
import net from "node:net";
import { consts } from "../constants/constants.js";

export const broker = await Aedes.createBroker();

export const initMqtt = async () => {
  const mqttServer = net.createServer(broker.handle);

  mqttServer.listen(consts.MQTT_PORT, consts.MQTT_HOST, () => {
    console.log(`MQTT Broker running on port ${consts.MQTT_PORT}`);
  });

  return broker;
};
