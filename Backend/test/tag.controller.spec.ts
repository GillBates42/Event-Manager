// Minimal globals to satisfy TS without installed Jest types during authoring
// They will be superseded by @types/jest at runtime
declare const describe: any, it: any, expect: any, beforeEach: any, jest: any;
import { Request, Response } from 'express';
import { TagController } from '../src/controller/tag.controller';

describe('TagController (unit)', () => {
  let controller: TagController;
  let tagsRepo: any;
  let eventsRepo: any;
  let req: Partial<Request>;
  let res: any;

  beforeEach(() => {
    tagsRepo = {
      getAllTags: jest.fn(),
      getTagByNameOrId: jest.fn(),
      createTag: jest.fn(),
      updateTag: jest.fn(),
      deleteTag: jest.fn(),
    } as any;

    eventsRepo = {
      getEventsByTagId: jest.fn(),
    } as any;

    controller = new TagController(tagsRepo, eventsRepo);

    res = {
      status(code: number) {
        this.statusCode = code;
        // @ts-ignore chainable
        return this;
      },
      send(payload: unknown) {
        this.body = payload;
        return this as any;
      },
      json(payload: unknown) {
        this.body = payload;
        return this as any;
      },
  } as any;
  });

  it('getAllTags returns list', async () => {
    const items = [
      { id: 't1', name: 'A', color: '#111', createdAt: null, updatedAt: null },
      { id: 't2', name: 'B', color: '#222', createdAt: null, updatedAt: null },
    ];
  (tagsRepo.getAllTags as any).mockResolvedValue(items);

    await controller.getAllTags({} as Request, res as Response);

    expect(tagsRepo.getAllTags).toHaveBeenCalled();
    expect(res.body).toEqual(items);
  });

  it('createTag validates and returns 201', async () => {
    const input = { name: 'Work', color: '#123456' };
    const created = { id: 'tid', ...input, createdAt: null, updatedAt: null };
  (tagsRepo.createTag as any).mockResolvedValue(created);

    req = { body: input } as Partial<Request>;
    await controller.createTag(req as Request, res as Response);

    expect(tagsRepo.createTag).toHaveBeenCalledWith(input);
    expect(res.statusCode).toBe(201);
    expect(res.body).toEqual(created);
  });
});
