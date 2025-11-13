import express, { Application } from 'express';
import request from 'supertest';

import { HealthController } from '../src/controller/health.controller';

/**
 * Functional test for the HealthController endpoint handler in isolation.
 */
describe('HealthController', () => {
  let app: Application;

  beforeEach(() => {
    app = express();
    const healthController = new HealthController();
    app.get('/health', healthController.getHealthStatus);
  });

  it('GET /health returns 200 with date', async () => {
    const response = await request(app).get('/health').expect(200);
    expect(response.body).toHaveProperty('date');
    expect(new Date(response.body.date)).toBeInstanceOf(Date);
  });
});
