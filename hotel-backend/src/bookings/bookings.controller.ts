import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { UpdateStatusDto, AdminResponseDto, AdminNotesDto } from '../common/dto/admin-input.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post()
  create(@Body() dto: CreateBookingDto, @Request() req) {
    return this.bookingsService.create(dto, req.user._id.toString());
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.bookingsService.findAll();
  }

  @Get('user/:id')
  findByUser(@Param('id') id: string, @Request() req) {
    // Un utente vede solo le proprie prenotazioni: :id viene ignorato.
    // Solo un admin può chiedere quelle di un altro utente.
    const targetId = req.user.role === 'admin' ? id : req.user._id.toString();
    return this.bookingsService.findByUser(targetId);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.bookingsService.updateStatus(id, dto.status);
  }

  @Patch(':id/respond')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  respond(@Param('id') id: string, @Body() dto: AdminResponseDto) {
    return this.bookingsService.respond(id, dto.adminResponse);
  }

  @Patch(':id/notes')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  updateNotes(@Param('id') id: string, @Body() dto: AdminNotesDto) {
    return this.bookingsService.updateNotes(id, dto.adminNotes);
  }
}
