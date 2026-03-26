import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Room, RoomDocument } from './schemas/room.schema';
import { CreateRoomDto } from './dto/create-room.dto';

@Injectable()
export class RoomsService {
  constructor(@InjectModel(Room.name) private roomModel: Model<RoomDocument>) {}

  findAll() {
    return this.roomModel.find({ isActive: { $ne: false } }).sort({ createdAt: -1 });
  }

  findAllAdmin() {
    return this.roomModel.find().sort({ createdAt: -1 });
  }

  async findOne(id: string) {
    const room = await this.roomModel.findById(id);
    if (!room) throw new NotFoundException('Room not found');
    return room;
  }

  create(dto: CreateRoomDto) {
    return this.roomModel.create(dto);
  }

  async update(id: string, dto: Partial<CreateRoomDto>) {
    const room = await this.roomModel.findByIdAndUpdate(id, dto, { new: true });
    if (!room) throw new NotFoundException('Room not found');
    return room;
  }

  async remove(id: string) {
    const room = await this.roomModel.findByIdAndDelete(id);
    if (!room) throw new NotFoundException('Room not found');
    return { message: 'Room deleted successfully' };
  }
}
