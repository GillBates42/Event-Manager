import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url().min(1),
  PORT: z.coerce.number().int().positive().default(3000),
  COUNTRY_CODE: z.string().default("DE"),
  HOLIDAY_API_BASE: z.string().url().default("https://date.nager.at/api/v3"),
});

export const ENV = envSchema.parse(process.env);
export type EnvType = typeof ENV;
