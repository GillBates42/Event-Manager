import { Router } from "express";
import { and, asc, eq, gte, ilike, lte, or, sql } from "drizzle-orm";
import { db, schema } from "../database/index.js";
import { eventCreateSchema, eventQuerySchema, eventUpdateSchema } from "../validation/event.js";

export const eventsRouter = Router();

// LIST + Suche/Filter + Pagination
eventsRouter.get("/", async (req, res, next) => {
  try {
    const { q, location, tagId, from, to, page = 1, pageSize = 20 } = eventQuerySchema.parse(req.query);

    const filters = [];
    if (q) {
      filters.push(or(ilike(schema.events.title, `%${q}%`), ilike(schema.events.description, `%${q}%`)));
    }
    if (location) {
      filters.push(ilike(schema.events.location, `%${location}%`));
    }
    if (from) filters.push(gte(schema.events.startDateTime, new Date(from)));
    if (to) filters.push(lte(schema.events.startDateTime, new Date(to)));
    const whereBase = filters.length ? and(...filters) : undefined;

    let items: any[] = [];
    let total = 0;

    if (typeof tagId === "number") {
      const where = whereBase ? and(whereBase, eq(schema.eventTags.tagId, tagId)) : eq(schema.eventTags.tagId, tagId);

      const rows = await db
        .select()
        .from(schema.events)
        .innerJoin(schema.eventTags, eq(schema.eventTags.eventId, schema.events.id))
        .where(where)
        .orderBy(asc(schema.events.startDateTime))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      items = rows.map((r) => r.events);

      const countRows = await db
        .select({ count: sql<number>`count(*)` })
        .from(schema.events)
        .innerJoin(schema.eventTags, eq(schema.eventTags.eventId, schema.events.id))
        .where(where);
      total = Number(countRows[0]?.count ?? 0);
    } else {
      // .where nur anwenden, wenn Filter vorhanden
      // const listQuery = db.select().from(schema.events); // before
      // if (whereBase) listQuery = listQuery.where(whereBase);

      const baseListQuery = db.select().from(schema.events);
      const listQuery = whereBase ? baseListQuery.where(whereBase) : baseListQuery;

      items = await listQuery
        .orderBy(asc(schema.events.startDateTime))
        .limit(pageSize)
        .offset((page - 1) * pageSize);

      // let countQuery = db.select({ count: sql<number>`count(*)` }).from(schema.events); // before
      // if (whereBase) countQuery = countQuery.where(whereBase);

      const baseCountQuery = db.select({ count: sql<number>`count(*)` }).from(schema.events);
      const countQuery = whereBase ? baseCountQuery.where(whereBase) : baseCountQuery;

      const countRows = await countQuery;
      total = Number(countRows[0]?.count ?? 0);
    }

    res.json({ items, page, pageSize, total });
  } catch (err) {
    next(err);
  }
});

// GET by id (inkl. Tags & Participants)
eventsRouter.get("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const event = await db.query.events.findFirst({
      where: eq(schema.events.id, id),
    });
    // vorher: if (!event) return res.status(404).json({ error: "NotFound" });
    if (!event) {
      res.status(404).json({ error: "NotFound" });
      return;
    }

    const tags = await db
      .select({ id: schema.tags.id, name: schema.tags.name, color: schema.tags.color })
      .from(schema.tags)
      .innerJoin(schema.eventTags, eq(schema.eventTags.tagId, schema.tags.id))
      .where(eq(schema.eventTags.eventId, id));

    const participants = await db
      .select({ id: schema.participants.id, name: schema.participants.name, email: schema.participants.email })
      .from(schema.participants)
      .innerJoin(schema.eventParticipants, eq(schema.eventParticipants.participantId, schema.participants.id))
      .where(eq(schema.eventParticipants.eventId, id));

    res.json({ ...event, tags, participants });
  } catch (err) {
    next(err);
  }
});

// CREATE
eventsRouter.post("/", async (req, res, next) => {
  try {
    const data = eventCreateSchema.parse(req.body);
    const created = await db.transaction(async (tx) => {
      const [e] = await tx
        .insert(schema.events)
        .values({
          title: data.title,
          startDateTime: new Date(data.startDateTime),
          endDateTime: data.endDateTime ? new Date(data.endDateTime) : null,
          ...(data.description !== undefined ? { description: data.description } : {}),
          ...(data.location !== undefined ? { location: data.location } : {}),
          ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        })
        .returning();

      if (!e) {
        throw new Error("Insert failed");
      }

      if (data.tagIds?.length) {
        const tagIds = [...new Set(data.tagIds)];
        await tx
          .insert(schema.eventTags)
          .values(tagIds.map((tid) => ({ eventId: e.id, tagId: tid })))
          .onConflictDoNothing();
      }
      if (data.participantIds?.length) {
        const participantIds = [...new Set(data.participantIds)];
        await tx
          .insert(schema.eventParticipants)
          .values(participantIds.map((pid) => ({ eventId: e.id, participantId: pid })))
          .onConflictDoNothing();
      }
      return e;
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// UPDATE
eventsRouter.put("/:id", async (req, res, next) => {
  try {
    const data = eventUpdateSchema.parse(req.body);
    const id = Number(req.params.id);
    const [updated] = await db
      .update(schema.events)
      .set({
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.description !== undefined ? { description: data.description } : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.startDateTime !== undefined ? { startDateTime: new Date(data.startDateTime) } : {}),
        // nur setzen, wenn Feld übergeben wurde; null erlaubt zum Leeren
        ...(data.endDateTime !== undefined
          ? { endDateTime: data.endDateTime ? new Date(data.endDateTime) : null }
          : {}),
        ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
        updatedAt: new Date(),
      })
      .where(eq(schema.events.id, id))
      .returning();
    // vorher: if (!updated) return res.status(404).json({ error: "NotFound" });
    if (!updated) {
      res.status(404).json({ error: "NotFound" });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// DELETE
eventsRouter.delete("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await db.transaction(async (tx) => {
      await tx.delete(schema.eventParticipants).where(eq(schema.eventParticipants.eventId, id));
      await tx.delete(schema.eventTags).where(eq(schema.eventTags.eventId, id));
      await tx.delete(schema.events).where(eq(schema.events.id, id));
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// RELATIONS
eventsRouter.post("/:id/tags/:tagId", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const tagId = Number(req.params.tagId);
    await db.insert(schema.eventTags).values({ eventId: id, tagId }).onConflictDoNothing();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete("/:id/tags/:tagId", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const tagId = Number(req.params.tagId);
    await db.delete(schema.eventTags).where(and(eq(schema.eventTags.eventId, id), eq(schema.eventTags.tagId, tagId)));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

eventsRouter.post("/:id/participants/:participantId", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const participantId = Number(req.params.participantId);
    await db.insert(schema.eventParticipants).values({ eventId: id, participantId }).onConflictDoNothing();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

eventsRouter.delete("/:id/participants/:participantId", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const participantId = Number(req.params.participantId);
    await db
      .delete(schema.eventParticipants)
      .where(and(eq(schema.eventParticipants.eventId, id), eq(schema.eventParticipants.participantId, participantId)));
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});