// backend\src\app.ts

import express from "express";
import cors from "cors";
import { broker } from "./mqtt/broker.js";

export const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Hello World!");
});

app.post("/api/mqtt/gpio/:pin", (req, res) => {
  // Παίρνουμε το pin από το URL και την εντολή από το body του HTTP request
  const pin = req.params.pin;
  const { command } = req.body;

  // Τα GPIO που επιτρέπουμε να ελέγχονται μέσω της εφαρμογής
  const allowedPins = ["18", "19", "23", "25", "26", "builtin"];

  // Ελέγχουμε αν το pin είναι ένα από τα επιτρεπόμενα
  if (!allowedPins.includes(pin)) {
    res.status(400).send("Invalid pin");
    return;
  }

  // Ελέγχουμε αν η εντολή είναι μία από τις επιτρεπόμενες
  if (!["ON", "OFF", "TOGGLE"].includes(command)) {
    res.status(400).send("Invalid command");
    return;
  }

  // Δημιουργούμε δυναμικά το MQTT topic ανάλογα με το pin
  const topic =
    pin === "builtin" ? "esp32/led/builtin" : `esp32/gpio/${pin}`;

  // Δημοσιεύουμε το μήνυμα στον MQTT broker
  broker.publish(
    {
      cmd: "publish", // command
      topic: topic,
      payload: Buffer.from(command), //	Το μήνυμα. Buffer.from() μετατρέπει το string σε bytes, ώστε να μεταδοθεί μέσω MQTT
      qos: 0, // Επίπεδο εγγύησης παράδοσης
      retain: false, // Αν θα διατηρηθεί το τελευταίο μήνυμα στον broker
      dup: false, // Αν το packet επισημαίνεται ως αναμετάδοση
    },
    (err) => {
      // Το callback εκτελείται όταν ολοκληρωθεί η διαδικασία publish
      if (err) {
        res.status(500).send("Publish failed");
        return;
      }

      res.send("Message published"); //HTTP απάντηση σε αυτόν που έκανε το HTTP request, δηλαδή στο React
    },
  );
});


// το κρατάω γιατί είναι η πρώτη πιο απλή μορφή ως παράδειγμα σύνταξης
// app.post("/api/mqtt/hello", (_req, res) => {
//   broker.publish(
//     {
//       cmd: "publish", // command
//       topic: "esp32/led/builtin",
//       payload: Buffer.from("TOGGLE"), //	Το μήνυμα. Buffer.from() μετατρέπει το string σε bytes, ώστε να μεταδοθεί μέσω MQTT
//       qos: 0, // Επίπεδο εγγύησης παράδοσης
//       retain: false, // Αν θα διατηρηθεί το τελευταίο μήνυμα στον broker
//       dup: false, // Αν το packet επισημαίνεται ως αναμετάδοση
//     },
//     () => {
//       res.send("Message published"); //HTTP απάντηση σε αυτόν που έκανε το HTTP request, δηλαδή στο React
//     },
//   );
// });
