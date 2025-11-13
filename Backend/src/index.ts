import { DI, initializeDependencyInjection } from './dependency-injection';

initializeDependencyInjection();

try {
  DI.server.start();
} catch (error) {
  console.error(error);
  process.exit(1);
}

/*
import "dotenv/config";
import { createApp } from "./app.js";

const PORT = Number.parseInt(process.env['PORT'] ?? '3000', 10);

const app = createApp();
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
*/
