// backend\src\app.ts

import express from "express";

export const app = express();

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Hello World!");
});