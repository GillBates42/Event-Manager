import { TestDatabase } from './helpers/database';
import { TagRepository } from '../src/database/repository/tag.repository';

describe('TagRepository (integration)', () => {
  const db = new TestDatabase();
  let repo: TagRepository;

  beforeAll(async () => {
    await db.setup();
    repo = new TagRepository(db.database);
  });

  afterAll(async () => {
    await db.teardown();
  });

  it('creates and retrieves tags sorted by name', async () => {
    const t1 = await repo.createTag({ name: 'Zebra', color: '#000000' });
    const t2 = await repo.createTag({ name: 'Alpha', color: '#ffffff' });

    expect(t1?.id).toBeDefined();
    expect(t2?.id).toBeDefined();

    const tags = await repo.getAllTags();
    expect(tags.map((t) => t.name)).toEqual(['Alpha', 'Zebra']);
  });

  it('updates and deletes tag', async () => {
    const t = await repo.createTag({ name: 'ToUpdate', color: '#111111' });
    expect(t?.id).toBeDefined();

    const updated = await repo.updateTag(t!.id, {
      name: 'Updated',
      color: '#222222',
    });
    expect(updated?.name).toBe('Updated');
    expect(updated?.color).toBe('#222222');

    await repo.deleteTag(t!.id);
    const after = await repo.getTagByNameOrId([t!.id], []);
    expect(after).toBeUndefined();
  });
});
