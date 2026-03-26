"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const booking_schema_1 = require("./schemas/booking.schema");
const room_schema_1 = require("../rooms/schemas/room.schema");
let BookingsService = class BookingsService {
    constructor(bookingModel, roomModel) {
        this.bookingModel = bookingModel;
        this.roomModel = roomModel;
    }
    async create(dto, userId) {
        const room = await this.roomModel.findById(dto.roomId);
        if (!room)
            throw new common_1.NotFoundException('Room not found');
        if (!room.isAvailable)
            throw new common_1.BadRequestException('Room is not available');
        const checkIn = new Date(dto.checkIn);
        const checkOut = new Date(dto.checkOut);
        if (checkIn >= checkOut) {
            throw new common_1.BadRequestException('Check-out must be after check-in');
        }
        const conflict = await this.bookingModel.findOne({
            roomId: dto.roomId,
            status: { $in: ['pending', 'confirmed'] },
            checkIn: { $lt: checkOut },
            checkOut: { $gt: checkIn },
        });
        if (conflict)
            throw new common_1.BadRequestException('Room is already booked for the selected dates');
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
    findByUser(userId) {
        return this.bookingModel
            .find({ userId })
            .populate('roomId', 'name type pricePerNight images')
            .sort({ createdAt: -1 });
    }
    async updateStatus(id, status) {
        const booking = await this.bookingModel.findByIdAndUpdate(id, { status }, { new: true });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found');
        return booking;
    }
    async respond(id, adminResponse) {
        const booking = await this.bookingModel.findByIdAndUpdate(id, { adminResponse }, { new: true });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found');
        return booking;
    }
    async updateNotes(id, adminNotes) {
        const booking = await this.bookingModel.findByIdAndUpdate(id, { adminNotes }, { new: true });
        if (!booking)
            throw new common_1.NotFoundException('Booking not found');
        return booking;
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __param(1, (0, mongoose_1.InjectModel)(room_schema_1.Room.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map