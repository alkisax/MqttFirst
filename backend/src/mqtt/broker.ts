// backend\src\mqtt\broker.ts
import { Aedes } from "aedes"; // αυτό είναι ο broker μου
import net from "node:net"; // e του Node.js που επιτρέπει τη δημιουργία TCP
import { consts } from "../constants/constants.js";
import "dotenv/config";

export const broker = await Aedes.createBroker(); 

// Ελέγχουμε τα credentials κάθε εισερχόμενης MQTT σύνδεσης
broker.authenticate = (_client, username, password, callback) => {
  const valid =
    username === process.env.MQTT_USERNAME &&
    password?.toString() === process.env.MQTT_PASSWORD &&
    Boolean(process.env.MQTT_USERNAME) &&
    Boolean(process.env.MQTT_PASSWORD);

  // Ενημερώνουμε τον broker αν επιτρέπεται η σύνδεση
  callback(null, valid);
};

export const initMqtt = async () => {
  // δημιουργώ τον server
  const mqttServer = net.createServer(broker.handle);

  // και ο server ακούει
  // port είναι η θύρα που παραχωρώ για να ακούει incoming | host ? | και έχω και ένα callback αν γίνουν όλα οκ να εμφανίσει μήνυμα 
  mqttServer.listen(consts.MQTT_PORT, consts.MQTT_HOST, () => {
    console.log(`MQTT Broker running on port ${consts.MQTT_PORT}`);
  });

  return broker;
};
