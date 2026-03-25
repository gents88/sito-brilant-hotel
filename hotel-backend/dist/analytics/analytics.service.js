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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const visit_schema_1 = require("./schemas/visit.schema");
const booking_schema_1 = require("../bookings/schemas/booking.schema");
let AnalyticsService = class AnalyticsService {
    constructor(visitModel, bookingModel) {
        this.visitModel = visitModel;
        this.bookingModel = bookingModel;
    }
    async trackVisit(data) {
        return this.visitModel.create(data);
    }
    async getDashboardData() {
        const [totalVisits, visitsBySource, recentVisits, bookingStats, revenueStats] = await Promise.all([
            this.visitModel.countDocuments(),
            this.visitModel.aggregate([
                { $group: { _id: '$source', count: { $sum: 1 } } },
            ]),
            this.visitModel.find().sort({ createdAt: -1 }).limit(10),
            this.bookingModel.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            this.bookingModel.aggregate([
                { $match: { status: 'confirmed' } },
                {
                    $group: {
                        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                        revenue: { $sum: '$totalPrice' },
                        bookings: { $sum: 1 },
                    },
                },
                { $sort: { _id: 1 } },
                { $limit: 12 },
            ]),
        ]);
        return {
            totalVisits,
            visitsBySource: visitsBySource.reduce((acc, v) => {
                acc[v._id] = v.count;
                return acc;
            }, {}),
            recentVisits,
            bookingStats: bookingStats.reduce((acc, b) => {
                acc[b._id] = b.count;
                return acc;
            }, {}),
            revenueByMonth: revenueStats,
        };
    }
    async getMostBookedRooms() {
        return this.bookingModel.aggregate([
            { $match: { status: 'confirmed' } },
            { $group: { _id: '$roomId', count: { $sum: 1 }, revenue: { $sum: '$totalPrice' } } },
            { $sort: { count: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: 'rooms',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'room',
                },
            },
            { $unwind: '$room' },
        ]);
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(visit_schema_1.Visit.name)),
    __param(1, (0, mongoose_1.InjectModel)(booking_schema_1.Booking.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map