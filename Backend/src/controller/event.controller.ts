// event.controller.ts
import { Request, Response } from 'express';
import { z } from 'zod';

import { EventRepository } from '../database/repository/event.repository';
import { TagRepository } from '../database/repository/tag.repository';
import { ParticipantRepository } from '../database/repository/participant.repository';
import {
  createEventZodSchema,
  updateEventZodSchema,
} from '../validation/validation';

export class EventController {
  constructor(
    private readonly eventRepository: EventRepository,
    private readonly tagRepository: TagRepository,
    private readonly participantRepository: ParticipantRepository,
  ) {}

  async getAllEvents(req: Request, res: Response): Promise<void> {
    const withRelations = z
      .boolean()
      .default(true)
      .parse(
        req.query['withRelations'] === 'true' ||
          req.query['withRelations'] === undefined,
      );

    const events = await this.eventRepository.getAllEvents(withRelations);
    res.send(events);
  }

  async createEvent(req: Request, res: Response): Promise<void> {
    console.log('Creating event with data:', req.body);
    const validatedData = createEventZodSchema.parse(req.body);

    const createdEvent = await this.eventRepository.createEvent(validatedData);

    if (!createdEvent) {
      res.status(500).json({ errors: ['Failed to create event'] });
      return;
    }

    if (validatedData.tags) {
      for (const tag of validatedData.tags) {
        if (tag.name) {
          const existingTag = await this.tagRepository.getTagByNameOrId(
            [],
            [tag.name],
          );

          if (existingTag) {
            await this.eventRepository.associateTagsWithEvent(
              createdEvent.id,
              [existingTag.id],
            );
          }
        }
      }
    }

    if (validatedData.participants) {
      for (const participant of validatedData.participants) {
        if (participant.email) {
          const existingParticipant = await this.participantRepository.getParticipantByIdOrEmail(
            [],
            [participant.email],
          );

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
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid event id format' })
      .parse(id);

    const existingEvent = await this.eventRepository.getEventById(validatedId);
    if (!existingEvent) {
      res.status(404).json({ errors: ['Event not found'] });
      return;
    }

    const validatedData = updateEventZodSchema.parse(req.body);

    const updatedEvent = await this.eventRepository.updateEvent(
      validatedId,
      validatedData,
    );

    res.send(updatedEvent);
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid event id format' })
      .parse(id);

    const existingEvent = await this.eventRepository.getEventById(validatedId);
    if (!existingEvent) {
      res.status(404).json({ errors: ['Event not found'] });
      return;
    }

    await this.eventRepository.deleteEvent(validatedId);
    res.status(204).send();
  }
}