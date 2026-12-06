import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PublicUser } from '../users/user.types';
import { CreateNoteDto, UpdateNoteDto } from './dto/note.dto';
import { NoteView } from './note.types';
import { NotesService } from './notes.service';

@ApiTags('Notes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a note for the signed-in user' })
  @ApiCreatedResponse({ description: 'The created note' })
  create(@CurrentUser() user: PublicUser, @Body() dto: CreateNoteDto): Promise<NoteView> {
    return this.notes.create(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List notes for the signed-in user' })
  @ApiOkResponse({ description: 'Notes newest first' })
  list(@CurrentUser() user: PublicUser): Promise<NoteView[]> {
    return this.notes.list(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Read one note owned by the signed-in user' })
  findOne(@CurrentUser() user: PublicUser, @Param('id') id: string): Promise<NoteView> {
    return this.notes.findOne(user.id, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a note owned by the signed-in user' })
  update(
    @CurrentUser() user: PublicUser,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ): Promise<NoteView> {
    return this.notes.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a note owned by the signed-in user' })
  @ApiNoContentResponse()
  remove(@CurrentUser() user: PublicUser, @Param('id') id: string): Promise<void> {
    return this.notes.remove(user.id, id);
  }
}
