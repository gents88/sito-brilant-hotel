import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Visit, VisitDocument } from './schemas/visit.schema';
import { Booking, BookingDocument } from '../bookings/schemas/booking.schema';

interface TrackVisitData {
  ip: string;
  path: string;
  source: string;
  userAgent: string;
}

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Visit.name) private visitModel: Model<VisitDocument>,
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
  ) {}

  async trackVisit(data: TrackVisitData) {
    return this.visitModel.create(data);
  }

  async getDashboardData() {
    const [totalVisits, visitsBySource, recentVisits, bookingStats, revenueStats] =
      await Promise.all([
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
}
