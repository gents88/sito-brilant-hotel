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
exports.RestaurantService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const reservation_schema_1 = require("./schemas/reservation.schema");
let RestaurantService = class RestaurantService {
    constructor(reservationModel) {
        this.reservationModel = reservationModel;
    }
    create(dto) {
        return this.reservationModel.create({ ...dto, date: new Date(dto.date) });
    }
    findAll() {
        return this.reservationModel.find().sort({ date: 1, time: 1 });
    }
    async updateStatus(id, status) {
        const reservation = await this.reservationModel.findByIdAndUpdate(id, { status }, { new: true });
        if (!reservation)
            throw new common_1.NotFoundException('Reservation not found');
        return reservation;
    }
    async respond(id, adminResponse) {
        const reservation = await this.reservationModel.findByIdAndUpdate(id, { adminResponse }, { new: true });
        if (!reservation)
            throw new common_1.NotFoundException('Reservation not found');
        return reservation;
    }
};
exports.RestaurantService = RestaurantService;
exports.RestaurantService = RestaurantService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(reservation_schema_1.Reservation.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], RestaurantService);
//# sourceMappingURL=restaurant.service.js.map