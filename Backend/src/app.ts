import express from "express";
import cors from "cors";
import helmet from "helmet";
import { errorHandler } from "./middleware/error.js";
import { eventsRouter } from "./routes/events.js";
import { tagsRouter } from "./routes/tags.js";
import { participantsRouter } from "./routes/participants.js";

export function createApp() {
  const app = express();
  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => res.json({ ok: true }));

  app.use("/api/events", eventsRouter);
  app.use("/api/tags", tagsRouter);
  app.use("/api/participants", participantsRouter);

  app.use(errorHandler);
  return app;
}