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

app.post("/api/mqtt/hello", (_req, res) => {
  broker.publish(
    {
      cmd: "publish", // command
      topic: "hello",
      payload: Buffer.from("Hello World"), //	Το μήνυμα. Buffer.from() μετατρέπει το string σε bytes, ώστε να μεταδοθεί μέσω MQTT
      qos: 0, // Επίπεδο εγγύησης παράδοσης
      retain: false, // Αν θα διατηρηθεί το τελευταίο μήνυμα στον broker
      dup: false, // Αν το packet επισημαίνεται ως αναμετάδοση
    },
    () => {
      res.send("Message published"); //HTTP απάντηση σε αυτόν που έκανε το HTTP request, δηλαδή στο React
    },
  );
});