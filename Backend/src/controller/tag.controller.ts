import { Request, Response } from 'express';
import { z } from 'zod';

import { TagRepository } from '../database/repository/tag.repository';
import { EventRepository } from '../database/repository/event.repository';
import {
  createTagZodSchema,
  updateTagZodSchema,
} from '../validation/validation';

export class TagController {
  constructor(
    private readonly tagRepository: TagRepository,
    private readonly eventRepository: EventRepository,
  ) {}

  async getAllTags(_req: Request, res: Response): Promise<void> {
    const tags = await this.tagRepository.getAllTags();
    res.send(tags);
  }

  async getTagById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid tag id format' })
      .parse(id);

    const tag = await this.tagRepository.getTagByNameOrId([validatedId], []);

    if (!tag) {
      res.status(404).json({ errors: ['Tag not found'] });
      return;
    }

    res.send(tag);
  }

  async createTag(req: Request, res: Response): Promise<void> {
    console.log('Creating tag with data:', req.body);
    const validatedData = createTagZodSchema.parse(req.body);

    const createdTag = await this.tagRepository.createTag(validatedData);
    res.status(201).send(createdTag);
  }

  async updateTag(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid tag id format' })
      .parse(id);

    const existingTag = await this.tagRepository.getTagByNameOrId(
      [validatedId],
      [],
    );
    if (!existingTag) {
      res.status(404).json({ errors: ['Tag not found'] });
      return;
    }

    const validatedData = updateTagZodSchema.parse(req.body);

    const updatedTag = await this.tagRepository.updateTag(
      validatedId,
      validatedData,
    );
    res.send(updatedTag);
  }

  async deleteTag(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid tag id format' })
      .parse(id);

    const existingTag = await this.tagRepository.getTagByNameOrId(
      [validatedId],
      [],
    );
    if (!existingTag) {
      res.status(404).json({ errors: ['Tag not found'] });
      return;
    }

    await this.tagRepository.deleteTag(validatedId);
    res.status(204).send();
  }

  // Liefert alle Events für eine gegebene Tag-ID
  async getEventsForTag(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid tag id format' })
      .parse(id);

    const existingTag = await this.tagRepository.getTagByNameOrId([validatedId], []);
    if (!existingTag) {
      res.status(404).json({ errors: ['Tag not found'] });
      return;
    }

    const withRelations = req.query['withRelations'] === 'false' ? false : true;
    const events = await this.eventRepository.getEventsByTagId(validatedId, withRelations);
    res.send(events);
  }
}