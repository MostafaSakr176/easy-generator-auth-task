import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { NotesService } from './notes.service';

const ownerId = new Types.ObjectId().toHexString();

function noteDocument(overrides: Record<string, unknown> = {}) {
  const now = new Date('2026-01-01T00:00:00.000Z');
  return {
    id: new Types.ObjectId().toHexString(),
    title: 'Grocery list',
    body: 'Milk and bread',
    createdAt: now,
    updatedAt: now,
    save: jest.fn().mockResolvedValue(undefined),
    deleteOne: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

describe('NotesService', () => {
  const model = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };
  let service: NotesService;

  beforeEach(() => {
    service = new NotesService(model as never);
  });

  it('creates a note for the owner', async () => {
    const created = noteDocument();
    model.create.mockResolvedValue(created);

    const result = await service.create(ownerId, { title: 'Grocery list', body: 'Milk and bread' });

    expect(model.create).toHaveBeenCalledWith({
      title: 'Grocery list',
      body: 'Milk and bread',
      ownerId: new Types.ObjectId(ownerId),
    });
    expect(result).toEqual({
      id: created.id,
      title: 'Grocery list',
      body: 'Milk and bread',
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
    });
  });

  it('lists only the query it was given for that owner', async () => {
    const exec = jest.fn().mockResolvedValue([noteDocument()]);
    model.find.mockReturnValue({ sort: () => ({ limit: () => ({ exec }) }) });

    const notes = await service.list(ownerId);

    expect(model.find).toHaveBeenCalledWith({ ownerId: new Types.ObjectId(ownerId) });
    expect(notes).toHaveLength(1);
  });

  it('rejects an update that changes nothing', async () => {
    await expect(service.update(ownerId, new Types.ObjectId().toHexString(), {})).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('returns not found for an unknown note', async () => {
    model.findOne.mockReturnValue({ exec: async () => null });
    await expect(service.findOne(ownerId, new Types.ObjectId().toHexString())).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('updates and deletes a note the owner has', async () => {
    const existing = noteDocument();
    model.findOne.mockReturnValue({ exec: async () => existing });

    const updated = await service.update(ownerId, existing.id, { title: 'Updated' });
    expect(updated.title).toBe('Updated');
    expect(existing.save).toHaveBeenCalled();

    await service.remove(ownerId, existing.id);
    expect(existing.deleteOne).toHaveBeenCalled();
  });
});
