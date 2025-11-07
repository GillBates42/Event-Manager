import { Request, Response } from 'express';
import { z } from 'zod';

import { ParticipantRepository } from '../database/repository/participant.repository';
import {
  createParticipantZodSchema,
  updateParticipantZodSchema,
} from '../validation/validation';

export class ParticipantController {
  constructor(private readonly participantRepository: ParticipantRepository) {}

  async getAllParticipants(_req: Request, res: Response): Promise<void> {
    const participants = await this.participantRepository.getAllParticipants();
    res.send(participants);
  }

  async getParticipantById(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid participant id format' })
      .parse(id);

    const participant = await this.participantRepository.getParticipantByIdOrEmail(
      [validatedId],
      [],
    );

    if (!participant) {
      res.status(404).json({ errors: ['Participant not found'] });
      return;
    }

    res.send(participant);
  }

  async createParticipant(req: Request, res: Response): Promise<void> {
    const validatedData = createParticipantZodSchema.parse(req.body);

    const createdParticipant = await this.participantRepository.createParticipant(
      validatedData,
    );
    res.status(201).send(createdParticipant);
  }

  async updateParticipant(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid participant id format' })
      .parse(id);

    const existingParticipant = await this.participantRepository.getParticipantByIdOrEmail(
      [validatedId],
      [],
    );
    if (!existingParticipant) {
      res.status(404).json({ errors: ['Participant not found'] });
      return;
    }

    const validatedData = updateParticipantZodSchema.parse(req.body);

    const updatedParticipant = await this.participantRepository.updateParticipant(
      validatedId,
      validatedData,
    );
    res.send(updatedParticipant);
  }

  async deleteParticipant(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const validatedId = z
      .string()
      .uuid({ message: 'Invalid participant id format' })
      .parse(id);

    const existingParticipant = await this.participantRepository.getParticipantByIdOrEmail(
      [validatedId],
      [],
    );
    if (!existingParticipant) {
      res.status(404).json({ errors: ['Participant not found'] });
      return;
    }

    await this.participantRepository.deleteParticipant(validatedId);
    res.status(204).send();
  }
}