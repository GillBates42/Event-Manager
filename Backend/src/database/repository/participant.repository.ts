import { eq, inArray, or } from 'drizzle-orm';

import { Database } from '../index';
import { participant } from '../schema/participant.schema';
import { CreateParticipant, UpdateParticipant } from '../../validation/validation';

export class ParticipantRepository {
  constructor(private readonly database: Database) {}

  // Gibt alle Participants sortiert nach Name zurück
  async getAllParticipants() {
    return this.database.query.participant.findMany({
      orderBy: (participant, { asc }) => [asc(participant.name)],
    });
  }

  // Gibt einen spezifischen Participant anhand der ID zurück
  async getParticipantByIdOrEmail(id: string[], email: string[]) {
    return this.database.query.participant.findFirst({
      where: or(inArray(participant.id, id), inArray(participant.email, email)),
    });
  }

  // Erstellt einen neuen Participant
  async createParticipant(data: CreateParticipant) {
    const [newParticipant] = await this.database
      .insert(participant)
      .values(data)
      .onConflictDoNothing()
      .returning();
    return newParticipant;
  }

  // Aktualisiert einen bestehenden Participant
  async updateParticipant(id: string, data: UpdateParticipant) {
    const [updatedParticipant] = await this.database
      .update(participant)
      .set(data)
      .where(eq(participant.id, id))
      .returning();
    return updatedParticipant;
  }

  // Löscht einen Participant anhand der ID
  async deleteParticipant(id: string) {
    return this.database.delete(participant).where(eq(participant.id, id));
  }
}