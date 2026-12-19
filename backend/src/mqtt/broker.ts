// backend\src\mqtt\broker.ts
import { Aedes } from "aedes"; // αυτό είναι ο broker μου
import net from "node:net"; // e του Node.js που επιτρέπει τη δημιουργία TCP
import tls from "node:tls";
import fs from "node:fs";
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

const createTlsServer = () => {
  const certPath = "/etc/letsencrypt/live/iot-basic.portfolio-projects.space";

  // Διαβάζουμε το ιδιωτικό κλειδί και το πιστοποιητικό
  return tls.createServer(
    {
      key: fs.readFileSync(`${certPath}/privkey.pem`),
      cert: fs.readFileSync(`${certPath}/fullchain.pem`),
      minVersion: "TLSv1.2",
    },
    broker.handle,
  );
};

export const initMqtt = async () => {
  // Ελέγχουμε αν έχουμε ενεργοποιήσει το TLS μέσω του .env
  const useTls = process.env.MQTT_TLS === "true";

  // Επιλέγουμε τη θύρα: 8883 για MQTT με TLS ή 1883 για απλό MQTT
  const port = useTls ? consts.MQTT_TLS_PORT : consts.MQTT_PORT;

  // Δημιουργούμε τον server
  // Αν έχουμε ενεργοποιήσει το TLS, δημιουργούμε ασφαλή TCP server
  // Διαφορετικά, δημιουργούμε απλό TCP server
  const mqttServer = useTls
    ? createTlsServer()
    : net.createServer(broker.handle);

  // Και ο server ακούει
  // port: η θύρα στην οποία ακούει εισερχόμενες συνδέσεις
  // host: οι τοπικές διευθύνσεις δικτύου στις οποίες ακούει (0.0.0.0 = όλες τις IPv4 διεπαφές)
  // callback: εκτελείται όταν ο server ξεκινήσει επιτυχώς να ακούει
  mqttServer.listen(port, consts.MQTT_HOST, () => {
    console.log(`MQTT Broker running on port ${port}`);
    console.log(`TLS enabled: ${useTls}`);
  });

  return broker;
};
