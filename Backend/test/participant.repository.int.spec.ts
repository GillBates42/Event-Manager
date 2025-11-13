import { TestDatabase } from './helpers/database';
import { ParticipantRepository } from '../src/database/repository/participant.repository';

describe('ParticipantRepository (integration)', () => {
  const db = new TestDatabase();
  let repo: ParticipantRepository;

  beforeAll(async () => {
    await db.setup();
    repo = new ParticipantRepository(db.database);
  });

  afterAll(async () => {
    await db.teardown();
  });

  it('creates, lists, updates and deletes participants', async () => {
    const p1 = await repo.createParticipant({ name: 'Charlie' });
    const p2 = await repo.createParticipant({ name: 'Alice' });
    expect(p1?.id).toBeDefined();
    expect(p2?.id).toBeDefined();

    const participants = await repo.getAllParticipants();
    expect(participants.map((p) => p.name)).toEqual(['Alice', 'Charlie']);

    const updated = await repo.updateParticipant(p1!.id, { name: 'Chuck' });
    expect(updated?.name).toBe('Chuck');

    await repo.deleteParticipant(p2!.id);
    const list2 = await repo.getAllParticipants();
    expect(list2.find((p) => p.id === p2!.id)).toBeUndefined();
  });
});
