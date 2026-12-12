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
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.bookingsService.updateStatus(id, status);
  }

  @Patch(':id/respond')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  respond(@Param('id') id: string, @Body('adminResponse') adminResponse: string) {
    return this.bookingsService.respond(id, adminResponse);
  }

  @Patch(':id/notes')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  updateNotes(@Param('id') id: string, @Body('adminNotes') adminNotes: string) {
    return this.bookingsService.updateNotes(id, adminNotes);
  }
}
