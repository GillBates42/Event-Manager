// event.controller.ts
import { Request, Response } from "express";
import { z } from "zod";

import { EventRepository } from "../database/repository/event.repository";
import { TagRepository } from "../database/repository/tag.repository";
import { ParticipantRepository } from "../database/repository/participant.repository";
import {
  createEventZodSchema,
  updateEventZodSchema,
} from "../validation/validation";
import { HolidayService } from "../services/holiday.service";

export class EventController {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly tagRepository: TagRepository,
    private readonly participantRepository: ParticipantRepository,
    private readonly holidayService: HolidayService,
  ) {}

  async getAllEvents(req: Request, res: Response): Promise<void> {
    const withRelations = z
      .boolean()
      .default(true)
      .parse(
        req.query["withRelations"] === "true" ||
          req.query["withRelations"] === undefined,
      );
    const withHolidays = z
      .boolean()
      .default(false)
      .parse(req.query["withHolidays"] === "true");

    const events = await this.eventRepository.getAllEvents(withRelations);

    if (withHolidays) {
      // Enrich each event with holidayInfo (non-persistent, computed on demand)
      for (const ev of events) {
        try {
          // startDatetime might be a string or Date depending on ORM mapping
          const iso =
            typeof ev.startDatetime === "string"
              ? ev.startDatetime
              : ev.startDatetime instanceof Date
                ? ev.startDatetime.toISOString()
                : undefined;
          const info = await this.holidayService.getHolidayInfo(iso);
          if (info) {
            // eslint-disable-next-line @typescript-eslint/ban-ts-comment
            // @ts-ignore augment response shape dynamically
            ev.holidayInfo = info;
          }
        } catch (e) {
          // Fail silently – do not block event listing
        }
      }
    }

    res.send(events);
  }

  async createEvent(req: Request, res: Response): Promise<void> {
    console.log("Creating event with data:", req.body);
    const validatedData = createEventZodSchema.parse(req.body);

    const createdEvent = await this.eventRepository.createEvent(validatedData);

    if (!createdEvent) {
      res.status(500).json({ errors: ["Failed to create event"] });
      return;
    }

    if (validatedData.tags) {
      for (const tag of validatedData.tags) {
        if (tag.id) {
          const existingTag = await this.tagRepository.getTagByNameOrId(
            [tag.id],
            [],
          );

          if (existingTag) {
            await this.eventRepository.associateTagsWithEvent(createdEvent.id, [
              existingTag.id,
            ]);
          }
        }
      }
    }

    if (validatedData.participants) {
      for (const participant of validatedData.participants) {
        if (participant.id) {
          const existingParticipant =
            await this.participantRepository.getParticipantById(participant.id);

          if (existingParticipant) {
            await this.eventRepository.associateParticipantsWithEvent(
              createdEvent.id,
              [existingParticipant.id],
            );
          }
        }
      }
    }

    const eventWithRelations = await this.eventRepository.getEventById(
      createdEvent.id,
      true,
    );

    res.status(201).send(eventWithRelations);
  }

  async updateEvent(req: Request, res: Response): Promise<void> {
    console.log("Updating event with data:", req.body);
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: "Invalid event id format" })
      .parse(id);

    const existingEvent = await this.eventRepository.getEventById(validatedId);
    if (!existingEvent) {
      res.status(404).json({ errors: ["Event not found"] });
      return;
    }

    const validatedData = updateEventZodSchema.parse(req.body);
    console.log("Validated data for update:", validatedData);

    const { tags, participants, ...eventProps } = validatedData as any;

    await this.eventRepository.updateEvent(validatedId, eventProps);

    // Tags ersetzen (falls Feld vorhanden)
    if (tags !== undefined) {
      const tagIds: string[] = [];
      for (const t of tags) {
        if (!t?.id) continue;
        const existingTag = await this.tagRepository.getTagByNameOrId(
          [t.id],
          [],
        );
        if (!existingTag) {
          res.status(400).json({ errors: [`Tag not found: ${t.id}`] });
          return;
        }
        tagIds.push(existingTag.id);
      }
      await this.eventRepository.replaceEventTags(validatedId, tagIds);
    }

    // Participants ersetzen (falls Feld vorhanden)
    if (participants !== undefined) {
      const participantIds: string[] = [];
      for (const p of participants) {
        if (!p?.id) continue;
        const existingParticipant =
          await this.participantRepository.getParticipantById(p.id);
        if (!existingParticipant) {
          res.status(400).json({ errors: [`Participant not found: ${p.id}`] });
          return;
        }
        participantIds.push(existingParticipant.id);
      }
      await this.eventRepository.replaceEventParticipants(
        validatedId,
        participantIds,
      );
    }

    const eventWithRelations = await this.eventRepository.getEventById(
      validatedId,
      true,
    );
    res.send(eventWithRelations);
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: "Invalid event id format" })
      .parse(id);

    const existingEvent = await this.eventRepository.getEventById(validatedId);
    if (!existingEvent) {
      res.status(404).json({ errors: ["Event not found"] });
      return;
    }

    await this.eventRepository.deleteEvent(validatedId);
    res.status(204).send();
  }
}
