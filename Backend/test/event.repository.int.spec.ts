import { TestDatabase } from './helpers/database';
import { EventRepository } from '../src/database/repository/event.repository';
import { TagRepository } from '../src/database/repository/tag.repository';
import { ParticipantRepository } from '../src/database/repository/participant.repository';

describe('EventRepository (integration)', () => {
  const db = new TestDatabase();
  let events: EventRepository;
  let tags: TagRepository;
  let participants: ParticipantRepository;

  beforeAll(async () => {
    await db.setup();
    events = new EventRepository(db.database);
    tags = new TagRepository(db.database);
    participants = new ParticipantRepository(db.database);
  });

  afterAll(async () => {
    await db.teardown();
  });

  it('creates event and associates tags and participants', async () => {
    const tag = await tags.createTag({ name: 'Work', color: '#123456' });
    const p = await participants.createParticipant({ name: 'Alice' });

    const ev = await events.createEvent({
      title: 'Kickoff',
      description: 'Project start',
      location: 'HQ',
      startDatetime: new Date('2025-01-15T09:00:00Z'),
    });

    expect(ev?.id).toBeDefined();

    await events.associateTagsWithEvent(ev!.id, [tag!.id]);
    await events.associateParticipantsWithEvent(ev!.id, [p!.id]);

  const withRels = await events.getEventById(ev!.id, true);
  const wr: any = withRels as any;
  expect(wr?.eventToTags?.length).toBe(1);
  expect(wr?.eventToParticipants?.length).toBe(1);
  });

  it('replaces associations and deletes event', async () => {
    const t1 = await tags.createTag({ name: 'T1', color: '#111111' });
    const t2 = await tags.createTag({ name: 'T2', color: '#222222' });
    const p1 = await participants.createParticipant({ name: 'Bob' });
    const p2 = await participants.createParticipant({ name: 'Eve' });

    const ev = await events.createEvent({
      title: 'Review',
      description: 'Sprint review',
      location: 'Remote',
      startDatetime: new Date('2025-02-01T10:00:00Z'),
    });

    await events.replaceEventTags(ev!.id, [t1!.id, t2!.id]);
    await events.replaceEventParticipants(ev!.id, [p1!.id, p2!.id]);

    const refreshed = (await events.getEventById(ev!.id, true)) as any;
    expect(((refreshed?.eventToTags ?? []) as any[]).map((et: any) => et.tag.id).sort()).toEqual([
      t1!.id,
      t2!.id,
    ].sort());
    expect(
      ((refreshed?.eventToParticipants ?? []) as any[])
        .map((ep: any) => ep.participant.id)
        .sort(),
    ).toEqual([p1!.id, p2!.id].sort());

    await events.deleteEvent(ev!.id);
    const gone = await events.getEventById(ev!.id, false);
    expect(gone).toBeUndefined();
  });
});
