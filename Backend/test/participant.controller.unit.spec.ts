import { Request, Response } from 'express';
import { ParticipantController } from '../src/controller/participant.controller';

// Unit tests for ParticipantController focusing on simple happy paths.
describe('ParticipantController (unit)', () => {
  let controller: ParticipantController;
  let participantRepo: any;
  let res: any;

  beforeEach(() => {
    participantRepo = {
      getAllParticipants: jest.fn(),
      createParticipant: jest.fn(),
      getParticipantById: jest.fn(),
      updateParticipant: jest.fn(),
      deleteParticipant: jest.fn(),
    };
    controller = new ParticipantController(participantRepo);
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

  it('getAllParticipants returns list', async () => {
    const items = [
      { id: 'p1', name: 'Alice', createdAt: null, updatedAt: null },
      { id: 'p2', name: 'Bob', createdAt: null, updatedAt: null },
    ];
    participantRepo.getAllParticipants.mockResolvedValue(items);
    await controller.getAllParticipants({} as Request, res as Response);
    expect(participantRepo.getAllParticipants).toHaveBeenCalled();
    expect(res.body).toEqual(items);
  });

  it('createParticipant validates and returns 201', async () => {
    const input = { name: 'Charlie' };
    const created = { id: 'pid', ...input, createdAt: null, updatedAt: null };
    participantRepo.createParticipant.mockResolvedValue(created);
    const req = { body: input } as Request;
    await controller.createParticipant(req, res as Response);
    expect(participantRepo.createParticipant).toHaveBeenCalledWith(input);
    expect(res.statusCode).toBe(201);
    expect(res.body).toEqual(created);
  });
});
