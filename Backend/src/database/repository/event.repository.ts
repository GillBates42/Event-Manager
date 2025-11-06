import { and, eq, like, gte, lte } from 'drizzle-orm';
import { Database } from '../index';
import { CreateEvent, UpdateEvent} from '../../validation/validation';
import { event } from '../schema/event.schema';
import { eventToTag } from '../schema/event-to-tag.schema';
import { eventToParticipant } from '../schema/event-to-participant.schema';

export class EventRepository {
  constructor(private readonly database: Database) {}

  async getAllEvents() {
    return this.database.query.event.findMany({
      orderBy: (t, { asc }) => [asc(t.dateTime)],
    });
  }

  async getEventById(id: string) {
    return this.database.query.event.findFirst({
      where: eq(event.id, id),
    });
  }

  async getEventsWithRelations() {
    return this.database.query.event.findMany({
      with: {
        eventToTags: { with: { tag: true } },
        eventToParticipants: { with: { participant: true } },
      },
      orderBy: (t, { asc }) => [asc(t.dateTime)],
    });
  }

  async getEventWithRelationsById(id: string) {
    return this.database.query.event.findFirst({
      where: eq(event.id, id),
      with: {
        eventToTags: { with: { tag: true } },
        eventToParticipants: { with: { participant: true } },
      },
    });
  }

  async createEvent(data: CreateEvent) {
    const [newEvent] = await this.database.insert(event).values(data).returning();
    return newEvent;
  }

  async updateEvent(id: string, data: UpdateEvent) {
    const [updatedEvent] = await this.database
      .update(event)
      .set(data)
      .where(eq(event.id, id))
      .returning();
    return updatedEvent;
  }

  async deleteEvent(id: string) {
    return this.database.delete(event).where(eq(event.id, id));
  }

  async searchEvents(filters: EventSearch) {
    const { title, location, startDate, endDate } = filters;

    return this.database.query.event.findMany({
      where: and(
        title ? like(event.title, `%${title}%`) : undefined,
        location ? like(event.location, `%${location}%`) : undefined,
        startDate ? gte(event.dateTime, startDate) : undefined,
        endDate ? lte(event.dateTime, endDate) : undefined,
      ),
      orderBy: (t, { asc }) => [asc(t.dateTime)],
    });
  }

  async associateTagsWithEvent(eventId: string, tagIds: string[]) {
    if (tagIds.length === 0) return [];
    return this.database.insert(eventToTag).values(tagIds.map((tagId) => ({ eventId, tagId }))).returning();
  }

  async removeAllTagsFromEvent(eventId: string) {
    return this.database.delete(eventToTag).where(eq(eventToTag.eventId, eventId));
  }

  async associateParticipantsWithEvent(eventId: string, participantIds: string[]) {
    if (participantIds.length === 0) return [];
    return this.database
      .insert(eventToParticipant)
      .values(participantIds.map((participantId) => ({ eventId, participantId })))
      .returning();
  }

  async removeAllParticipantsFromEvent(eventId: string) {
    return this.database.delete(eventToParticipant).where(eq(eventToParticipant.eventId, eventId));
  }
}