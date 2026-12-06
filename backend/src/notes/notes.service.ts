import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateNoteDto, UpdateNoteDto } from './dto/note.dto';
import { NoteView } from './note.types';
import { Note, NoteDocument } from './schemas/note.schema';

@Injectable()
export class NotesService {
  constructor(@InjectModel(Note.name) private readonly notes: Model<Note>) {}

  async create(ownerId: string, dto: CreateNoteDto): Promise<NoteView> {
    const note = await this.notes.create({
      title: dto.title,
      body: dto.body,
      ownerId: this.asObjectId(ownerId),
    });
    return toView(note);
  }

  async list(ownerId: string): Promise<NoteView[]> {
    const notes = await this.notes
      .find({ ownerId: this.asObjectId(ownerId) })
      .sort({ updatedAt: -1 })
      .limit(100)
      .exec();
    return notes.map(toView);
  }

  async findOne(ownerId: string, id: string): Promise<NoteView> {
    const note = await this.ownedNote(ownerId, id);
    return toView(note);
  }

  async update(ownerId: string, id: string, dto: UpdateNoteDto): Promise<NoteView> {
    if (dto.title === undefined && dto.body === undefined) {
      throw new BadRequestException('Provide a title or a body to update');
    }
    const note = await this.ownedNote(ownerId, id);
    if (dto.title !== undefined) note.title = dto.title;
    if (dto.body !== undefined) note.body = dto.body;
    await note.save();
    return toView(note);
  }

  async remove(ownerId: string, id: string): Promise<void> {
    const note = await this.ownedNote(ownerId, id);
    await note.deleteOne();
  }

  private async ownedNote(ownerId: string, id: string): Promise<NoteDocument> {
    if (!isObjectId(id)) throw new NotFoundException('Note not found');
    const note = await this.notes
      .findOne({ _id: this.asObjectId(id), ownerId: this.asObjectId(ownerId) })
      .exec();
    if (!note) throw new NotFoundException('Note not found');
    return note;
  }

  private asObjectId(id: string): Types.ObjectId {
    if (!isObjectId(id)) throw new NotFoundException('Note not found');
    return new Types.ObjectId(id);
  }
}

function toView(note: NoteDocument): NoteView {
  return {
    id: note.id,
    title: note.title,
    body: note.body,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
  };
}

function isObjectId(id: string): boolean {
  if (!Types.ObjectId.isValid(id)) return false;
  return new Types.ObjectId(id).toHexString() === id.toLowerCase();
}
