import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { Routes } from './routes/routes';
import { globalErrorHandler } from './utils/global-error';

export class App {
  private app: Application;

  constructor(private readonly routes: Routes) {
    this.app = express();
    this._registerMiddlewares();
    this._registerRoutes();
    this._registerErrorHandlers();
  }

  private _registerMiddlewares() {
    // Middlewares could also be injected via constructor which would be even better and easily testable
    this.app.use(cors({ origin: true, credentials: true }));
    this.app.use(helmet());
    this.app.use(express.json());

    this.app.use((req, _res, next) => {
      console.info(`New request to ${req.path}`);
      next();
    });
  }

  private _registerRoutes() {
    this.app.use('/api', this.routes.getRouter());
  }

  private _registerErrorHandlers() {
    // The errorHandler could also be injected via constructor which would be even better and easily testable
    this.app.use(globalErrorHandler);
  }

  public listen(port: number, callback: () => void) {
    return this.app.listen(port, callback);
  }
}

/*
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
*/
