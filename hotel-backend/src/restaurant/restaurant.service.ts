import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Reservation, ReservationDocument } from './schemas/reservation.schema';
import { CreateReservationDto } from './dto/create-reservation.dto';

@Injectable()
export class RestaurantService {
  constructor(
    @InjectModel(Reservation.name)
    private reservationModel: Model<ReservationDocument>,
  ) {}

  create(dto: CreateReservationDto) {
    return this.reservationModel.create({ ...dto, date: new Date(dto.date) });
  }

  findAll() {
    return this.reservationModel.find().sort({ date: 1, time: 1 });
  }

  async updateStatus(id: string, status: string) {
    const reservation = await this.reservationModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }

  async respond(id: string, adminResponse: string) {
    const reservation = await this.reservationModel.findByIdAndUpdate(
      id,
      { adminResponse },
      { new: true },
    );
    if (!reservation) throw new NotFoundException('Reservation not found');
    return reservation;
  }
}
