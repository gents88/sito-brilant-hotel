import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { Room, RoomDocument } from '../rooms/schemas/room.schema';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
  ) {}

  async create(dto: CreateBookingDto, userId: string) {
    const room = await this.roomModel.findById(dto.roomId);
    if (!room) throw new NotFoundException('Room not found');
    if (!room.isAvailable) throw new BadRequestException('Room is not available');

    const checkIn = new Date(dto.checkIn);
    const checkOut = new Date(dto.checkOut);

    if (checkIn >= checkOut) {
      throw new BadRequestException('Check-out must be after check-in');
    }

    // Availability check: overlap rule
    const conflict = await this.bookingModel.findOne({
      roomId: dto.roomId,
      status: { $in: ['pending', 'confirmed'] },
      checkIn: { $lt: checkOut },
      checkOut: { $gt: checkIn },
    });
    if (conflict) throw new BadRequestException('Room is already booked for the selected dates');

    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    const totalPrice = nights * room.pricePerNight;

    return this.bookingModel.create({ ...dto, userId, checkIn, checkOut, totalPrice });
  }

  findAll() {
    return this.bookingModel
      .find()
      .populate('userId', 'name email')
      .populate('roomId', 'name type pricePerNight images')
      .sort({ createdAt: -1 });
  }

  findByUser(userId: string) {
    return this.bookingModel
      .find({ userId })
      .populate('roomId', 'name type pricePerNight images')
      .sort({ createdAt: -1 });
  }

  async updateStatus(id: string, status: string) {
    const booking = await this.bookingModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async respond(id: string, adminResponse: string) {
    const booking = await this.bookingModel.findByIdAndUpdate(
      id,
      { adminResponse },
      { new: true },
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }

  async updateNotes(id: string, adminNotes: string) {
    const booking = await this.bookingModel.findByIdAndUpdate(
      id,
      { adminNotes },
      { new: true },
    );
    if (!booking) throw new NotFoundException('Booking not found');
    return booking;
  }
}
