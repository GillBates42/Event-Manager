import { App } from './app';
import { ENV } from './config/env.config';
import { DiaryEntryController } from './controller/diary-entry.controller';
import { HealthController } from './controller/health.controller';
import { TagController } from './controller/tag.controller';
import { Database, db } from './database';
import { EventRepository } from './database/repository/event.repository';
import { TagRepository } from './database/repository/tag.repository';
import { ParticipantRepository } from './database/repository/participant.repository';
import { Routes } from './routes/routes';
import { Server } from './server';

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
    diaryEntry: DiaryEntryController;
    health: HealthController;
    tag: TagController;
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

  // Initialize controllers
  DI.controllers = {
    diaryEntry: new DiaryEntryController(
      DI.repositories.event,
      DI.repositories.tag,
    ),
    health: new HealthController(),
    tag: new TagController(DI.repositories.tag),
  };

  // Initialize routes
  DI.routes = new Routes(
    DI.controllers.health,
    DI.controllers.tag,
    DI.controllers.diaryEntry,
  );

  // Initialize app
  DI.app = new App(DI.routes);
  DI.server = new Server(DI.app, ENV);
}
