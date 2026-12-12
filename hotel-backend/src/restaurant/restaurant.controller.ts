import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { RestaurantService } from './restaurant.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles, Role } from '../common/decorators/roles.decorator';
import { UpdateStatusDto, AdminResponseDto } from '../common/dto/admin-input.dto';

@Controller('reservations')
export class RestaurantController {
  constructor(private readonly restaurantService: RestaurantService) {}

  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.restaurantService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.restaurantService.findAll();
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.restaurantService.updateStatus(id, dto.status);
  }

  @Patch(':id/respond')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  respond(@Param('id') id: string, @Body() dto: AdminResponseDto) {
    return this.restaurantService.respond(id, dto.adminResponse);
  }
}
