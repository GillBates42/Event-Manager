import { App } from "./app";
import { ENV } from "./config/env.config";
import { EventController } from "./controller/event.controller";
import { HealthController } from "./controller/health.controller";
import { TagController } from "./controller/tag.controller";
import { ParticipantController } from "./controller/participant.controller";
import { Database, db } from "./database";
import { EventRepository } from "./database/repository/event.repository";
import { TagRepository } from "./database/repository/tag.repository";
import { ParticipantRepository } from "./database/repository/participant.repository";
import { Routes } from "./routes/routes";
import { HolidayService } from "./services/holiday.service";
import { Server } from "./server";

export const DI = {} as {
  app: App;
  db: Database;
  server: Server;
  routes: Routes;
  repositories: {
    event: EventRepository;
    participant: ParticipantRepository;
    tag: TagRepository;
  };
  controllers: {
    event: EventController;
    health: HealthController;
    tag: TagController;
    participant: ParticipantController;
  };
  services: {
    holidays: HolidayService;
  };
};

export function initializeDependencyInjection() {
  // Initialize database
  DI.db = db;

  // Initialize repositories
  DI.repositories = {
    event: new EventRepository(DI.db),
    participant: new ParticipantRepository(DI.db),
    tag: new TagRepository(DI.db),
  };

  // Initialize services
  DI.services = {
    holidays: new HolidayService(),
  };

  // Initialize controllers
  DI.controllers = {
    event: new EventController(
      DI.repositories.event,
      DI.repositories.tag,
      DI.repositories.participant,
      DI.services.holidays,
    ),
    health: new HealthController(),
    tag: new TagController(DI.repositories.tag, DI.repositories.event),
    participant: new ParticipantController(DI.repositories.participant),
  };

  // Initialize routes
  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.tag,
    DI.controllers.event,
    DI.controllers.participant,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
