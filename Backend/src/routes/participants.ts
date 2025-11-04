import { Router } from "express";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "../database/index.js";
import { participantCreateSchema, participantUpdateSchema } from "../validation/participant.js";

export const participantsRouter = Router();

participantsRouter.get("/", async (_req, res, next) => {
  try {
    const items = await db.select().from(schema.participants).orderBy(asc(schema.participants.name));
    return res.json(items);
  } catch (err) {
    return next(err);
  }
});

participantsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [item] = await db.select().from(schema.participants).where(eq(schema.participants.id, id));
    if (!item) return res.status(404).json({ error: "NotFound" });
    return res.json(item);
  } catch (err) {
    return next(err);
  }
});

participantsRouter.get("/:id/events", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const now = new Date();

    const eventsForP = await db
      .select({
        id: schema.events.id,
        title: schema.events.title,
        startDateTime: schema.events.startDateTime,
      })
      .from(schema.events)
      .innerJoin(schema.eventParticipants, eq(schema.eventParticipants.eventId, schema.events.id))
      .where(eq(schema.eventParticipants.participantId, id))
      .orderBy(asc(schema.events.startDateTime));

    const past = eventsForP.filter((e) => e.startDateTime < now);
    const upcoming = eventsForP.filter((e) => e.startDateTime >= now);

    return res.json({ past, upcoming });
  } catch (err) {
    return next(err);
  }
});

participantsRouter.post("/", async (req, res, next) => {
  try {
    const data = participantCreateSchema.parse(req.body);
    const [created] = await db.insert(schema.participants).values(data).returning();
    return res.status(201).json(created);
  } catch (err) {
    return next(err);
  }
});

participantsRouter.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const data = participantUpdateSchema.parse(req.body);

    const updateData = {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.email !== undefined ? { email: data.email } : {}),
      updatedAt: new Date(),
    } satisfies Partial<typeof schema.participants.$inferInsert>;

    const [updated] = await db
      .update(schema.participants)
      .set(updateData)
      .where(eq(schema.participants.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "NotFound" });
    return res.json(updated);
  } catch (err) {
    return next(err);
  }
});

participantsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await db.delete(schema.participants).where(eq(schema.participants.id, id));
    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});