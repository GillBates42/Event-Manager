import { Router } from "express";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "../database/index.js";
import { tagCreateSchema, tagUpdateSchema } from "../validation/tag.js";

export const tagsRouter = Router();

tagsRouter.get("/", async (_req, res, next) => {
  try {
    const items = await db.select().from(schema.tags).orderBy(asc(schema.tags.name));
    res.json(items);
  } catch (err) {
    next(err);
  }
});

tagsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [item] = await db.select().from(schema.tags).where(eq(schema.tags.id, id));
    if (!item) return res.status(404).json({ error: "NotFound" });
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

tagsRouter.get("/:id/events", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const rows = await db
      .select({ id: schema.events.id, title: schema.events.title, startDateTime: schema.events.startDateTime })
      .from(schema.events)
      .innerJoin(schema.eventTags, eq(schema.eventTags.eventId, schema.events.id))
      .where(eq(schema.eventTags.tagId, id))
      .orderBy(asc(schema.events.startDateTime));
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

tagsRouter.post("/", async (req, res, next) => {
  try {
    const data = tagCreateSchema.parse(req.body);
    const [created] = await db.insert(schema.tags).values(data).returning();
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

tagsRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = tagUpdateSchema.parse(req.body);
    const [updated] = await db.update(schema.tags).set({ ...data, updatedAt: new Date() }).where(eq(schema.tags.id, id)).returning();
    if (!updated) return res.status(404).json({ error: "NotFound" });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

tagsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await db.delete(schema.tags).where(eq(schema.tags.id, id));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});