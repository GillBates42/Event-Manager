import { Request, Response } from 'express';
import { EventController } from '../src/controller/event.controller';

describe('EventController (unit)', () => {
  let controller: EventController;
  let eventRepo: any;
  let tagRepo: any;
  let participantRepo: any;
  let holidayService: any;
  let res: any;

  beforeEach(() => {
    eventRepo = {
      getAllEvents: jest.fn(),
      createEvent: jest.fn(),
      getEventById: jest.fn(),
      associateTagsWithEvent: jest.fn(),
      associateParticipantsWithEvent: jest.fn(),
    };
    tagRepo = {
      getTagByNameOrId: jest.fn(),
    };
    participantRepo = {
      getParticipantById: jest.fn(),
    };
    holidayService = {
      getHolidayInfo: jest.fn().mockResolvedValue({ isHoliday: false }),
    };
    controller = new EventController(
      eventRepo,
      tagRepo,
      participantRepo,
      holidayService,
    );
    res = {
      status(code: number) {
        this.statusCode = code;
        return this;
      },
      send(payload: unknown) {
        this.body = payload;
        return this;
      },
      json(payload: unknown) {
        this.body = payload;
        return this;
      },
    };
  });

  it('getAllEvents returns events with optional holiday enrichment', async () => {
    const items = [
      {
        id: 'e1',
        title: 'Kickoff',
        description: 'Start',
        location: 'HQ',
        startDatetime: new Date('2025-01-01T09:00:00Z'),
        createdAt: null,
        updatedAt: null,
      },
    ];
    eventRepo.getAllEvents.mockResolvedValue(items);
    const req = {
      query: { withRelations: 'true', withHolidays: 'true' },
    } as unknown as Request;
    await controller.getAllEvents(req, res as Response);
    expect(eventRepo.getAllEvents).toHaveBeenCalledWith(true);
    expect(holidayService.getHolidayInfo).toHaveBeenCalled();
    expect(res.body[0].title).toBe('Kickoff');
  });

  it('createEvent persists event and associates tags & participants', async () => {
    const req = {
      body: {
        title: 'Meeting',
        description: 'Weekly sync',
        location: 'Online',
        startDatetime: new Date('2025-02-02T10:00:00Z'),
        // Use valid UUID format strings to satisfy zod validation
        tags: [{ id: '11111111-1111-4111-8111-111111111111' }],
        participants: [{ id: '22222222-2222-4222-8222-222222222222' }],
      },
    } as unknown as Request;

    const createdEvent = { id: 'e123', ...req.body };
    eventRepo.createEvent.mockResolvedValue(createdEvent);
  tagRepo.getTagByNameOrId.mockResolvedValue({ id: '11111111-1111-4111-8111-111111111111', name: 'Work' });
  participantRepo.getParticipantById.mockResolvedValue({ id: '22222222-2222-4222-8222-222222222222', name: 'Alice' });
    eventRepo.getEventById.mockResolvedValue({
      id: 'e123',
      title: 'Meeting',
      description: 'Weekly sync',
      location: 'Online',
      startDatetime: req.body.startDatetime,
      eventToTags: [{ tag: { id: 't1', name: 'Work', color: '#111' } }],
      eventToParticipants: [{ participant: { id: 'p1', name: 'Alice' } }],
    });

    await controller.createEvent(req, res as Response);
    expect(eventRepo.createEvent).toHaveBeenCalled();
  expect(tagRepo.getTagByNameOrId).toHaveBeenCalledWith(['11111111-1111-4111-8111-111111111111'], []);
  expect(eventRepo.associateTagsWithEvent).toHaveBeenCalledWith('e123', ['11111111-1111-4111-8111-111111111111']);
  expect(participantRepo.getParticipantById).toHaveBeenCalledWith('22222222-2222-4222-8222-222222222222');
  expect(eventRepo.associateParticipantsWithEvent).toHaveBeenCalledWith('e123', ['22222222-2222-4222-8222-222222222222']);
    expect(eventRepo.getEventById).toHaveBeenCalledWith('e123', true);
    expect(res.statusCode).toBe(201);
    expect(res.body.eventToTags.length).toBe(1);
    expect(res.body.eventToParticipants.length).toBe(1);
  });
});
