import {eq, inArray, or} from 'drizzle-orm';

import type { Database } from '../index';
import { tag } from '../schema/tag.schema';
import { CreateTag, UpdateTag } from '../../validation/validation';

export class TagRepository {
  constructor(private readonly database: Database) {}

  // Gibt alle Tags sortiert nach Name zurück
  async getAllTags() {
    return this.database.query.tag.findMany({
      orderBy: (tag, { asc }) => [asc(tag.name)],
    });
  }

  // Gibt ein spezifisches Tag anhand der ID oder des Namens zurück
  async getTagByNameOrId(ids: string[], names: string[]) {
    return this.database.query.tag.findFirst({
      where: or(
        inArray(tag.id, ids),
        inArray(tag.name, names)
      ),
    });
  }

  // Erstellt ein neues Tag in der Datenbank
  async createTag(data: CreateTag) {
    const [newTag] = await this.database
      .insert(tag)
      .values(data)
      .onConflictDoNothing()
      .returning();
    return newTag;
  }

  // Aktualisiert ein bestehendes Tag anhand der ID
  async updateTag(id: string, data: UpdateTag) {
    const [updatedTag] = await this.database
      .update(tag)
      .set(data)
      .where(eq(tag.id, id))
      .returning();
    return updatedTag;
  }

  // Löscht ein Tag anhand der ID
  async deleteTag(id: string) {
    return this.database.delete(tag).where(eq(tag.id, id));
  }
}