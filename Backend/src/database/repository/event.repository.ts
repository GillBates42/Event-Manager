import { and, eq } from 'drizzle-orm';
import { Database } from '../index';
import { CreateEvent, UpdateEvent } from '../../validation/validation';
import { event } from '../schema/event.schema';
import { eventToTag } from '../schema/event-to-tag.schema';
import { eventToParticipant } from '../schema/event-to-participant.schema';

export class EventRepository {
  constructor(private readonly database: Database) {}

  // Gibt alle Events mit optionalen Relationen zurück (zugehörige Tags und Teilnehmer)
  async getAllEvents(includeRelations = true) {
    return this.database.query.event.findMany({
      with: includeRelations
        ? {
            eventToTags: { with: { tag: true } },
            eventToParticipants: { with: { participant: true } },
          }
        : undefined,
      orderBy: (t, { asc }) => [asc(t.title)],
    });
  }

  // Gibt ein spezifisches Event anhand der ID zurück, optional mit seinen zugehörigen Tags und Teilnehmern
  async getEventById(id: string, includeRelations = true) {
    return this.database.query.event.findFirst({
      where: eq(event.id, id),
      with: includeRelations
        ? {
            eventToTags: { with: { tag: true } },
            eventToParticipants: { with: { participant: true } },
          }
        : undefined,
    });
  }

  // Erstellt ein neues Event in der Datenbank
  async createEvent(data: CreateEvent) {
    const [newEvent] = await this.database
      .insert(event)
      .values(data)
      .returning();
    return newEvent;
  }

  // Aktualisiert ein bestehendes Event in der Datenbank
  async updateEvent(id: string, data: UpdateEvent) {
    const [updatedEvent] = await this.database
      .update(event)
      .set(data)
      .where(eq(event.id, id))
      .returning();
    return updatedEvent;
  }

  // Löscht ein Event aus der Datenbank
  async deleteEvent(id: string) {
    return this.database.delete(event).where(eq(event.id, id));
  }

  // Gibt alle Tags zurück, die mit einem bestimmten Event assoziiert sind
  async getTagAssociationsForEvent(eventId: string) {
    return this.database
      .select()
      .from(eventToTag)
      .where(eq(eventToTag.eventId, eventId));
  }

  // Assoziiert eine Liste von Tags mit einem Event
  async associateTagsWithEvent(eventId: string, tagIds: string[]) {
    const existingAssociations = await this.getTagAssociationsForEvent(eventId);
    const existingTagIds = existingAssociations.map((assoc) => assoc.tagId);
    const newTagIds = tagIds.filter((tagId) => !existingTagIds.includes(tagId));

    // Nur falls neue Tags vorhanden sind, werden diese assoziiert
    if (newTagIds.length > 0)
      return this.database
        .insert(eventToTag)
        .values(newTagIds.map((tagId) => ({ eventId, tagId })))
        .returning();
    return { rowCount: 0 };
  }

  // Entfernt alle Tag-Assoziationen von einem Event
  async removeAllTagsFromEvent(eventId: string) {
    return this.database
      .delete(eventToTag)
      .where(eq(eventToTag.eventId, eventId));
  }

  // Entfernt eine spezifische Tag-Assoziation von einem Event
  async removeTagFromEvent(eventId: string, tagId: string) {
    return this.database
      .delete(eventToTag)
      .where(and(eq(eventToTag.eventId, eventId), eq(eventToTag.tagId, tagId)));
  }

  // Gibt alle Teilnehmer zurück, die mit einem bestimmten Event assoziiert sind
  async getParticipantAssociationsForEvent(eventId: string) {
    return this.database
      .select()
      .from(eventToParticipant)
      .where(eq(eventToParticipant.eventId, eventId));
  }

  // Assoziiert eine Liste von Teilnehmern mit einem Event
  async associateParticipantsWithEvent(
    eventId: string,
    participantIds: string[],
  ) {
    const existingAssociations =
      await this.getParticipantAssociationsForEvent(eventId);
    const existingParticipantIds = existingAssociations.map(
      (assoc) => assoc.participantId,
    );
    const newParticipantIds = participantIds.filter(
      (participantId) => !existingParticipantIds.includes(participantId),
    );

    // Nur falls neue Teilnehmer vorhanden sind, werden diese assoziiert
    if (newParticipantIds.length > 0)
      return this.database
        .insert(eventToParticipant)
        .values(
          newParticipantIds.map((participantId) => ({
            eventId,
            participantId,
          })),
        )
        .returning();
    return { rowCount: 0 };
  }

  // Entfernt alle Teilnehmer-Assoziationen von einem Event
  async removeAllParticipantsFromEvent(eventId: string) {
    return this.database
      .delete(eventToParticipant)
      .where(eq(eventToParticipant.eventId, eventId));
  }

  // Entfernt eine spezifische Teilnehmer-Assoziation von einem Event
  async removeParticipantFromEvent(eventId: string, participantId: string) {
    return this.database
      .delete(eventToParticipant)
      .where(
        and(
          eq(eventToParticipant.eventId, eventId),
          eq(eventToParticipant.participantId, participantId),
        ),
      );
  }

  async replaceEventTags(eventId: string, tagIds: string[]): Promise<void> {
    await this.database.transaction(async (tx) => {
      await tx.delete(eventToTag).where(eq(eventToTag.eventId, eventId));
      if (tagIds.length) {
        await tx
          .insert(eventToTag)
          .values(tagIds.map((tagId) => ({ eventId, tagId })));
      }
    });
  }

  async replaceEventParticipants(
    eventId: string,
    participantIds: string[],
  ): Promise<void> {
    await this.database.transaction(async (tx) => {
      await tx
        .delete(eventToParticipant)
        .where(eq(eventToParticipant.eventId, eventId));
      if (participantIds.length) {
        await tx
          .insert(eventToParticipant)
          .values(
            participantIds.map((participantId) => ({ eventId, participantId })),
          );
      }
    });
  }

  // Holt alle Events zu einer Tag-ID. Vermeidet Subquery-Typinkompatibilität, indem zuerst die IDs geholt werden.
  async getEventsByTagId(tagId: string, includeRelations = true) {
    const rows = await this.database
      .select({ eventId: eventToTag.eventId })
      .from(eventToTag)
      .where(eq(eventToTag.tagId, tagId));

    const eventIds = rows.map((r) => r.eventId);
    if (eventIds.length === 0) return [];

    return this.database.query.event.findMany({
      with: includeRelations
        ? {
            eventToTags: { with: { tag: true } },
            eventToParticipants: { with: { participant: true } },
          }
        : undefined,
      where: (events, { inArray }) => inArray(events.id, eventIds),
      orderBy: (t, { asc }) => [asc(t.startDatetime)],
    });
  }
}
