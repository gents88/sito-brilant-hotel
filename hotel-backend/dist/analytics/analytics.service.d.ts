import { Model } from 'mongoose';
import { Visit, VisitDocument } from './schemas/visit.schema';
import { BookingDocument } from '../bookings/schemas/booking.schema';
interface TrackVisitData {
    ip: string;
    path: string;
    source: string;
    userAgent: string;
}
export declare class AnalyticsService {
    private visitModel;
    private bookingModel;
    constructor(visitModel: Model<VisitDocument>, bookingModel: Model<BookingDocument>);
    trackVisit(data: TrackVisitData): Promise<import("mongoose").Document<unknown, {}, VisitDocument, {}, {}> & Visit & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    getDashboardData(): Promise<{
        totalVisits: number;
        visitsBySource: any;
        recentVisits: (import("mongoose").Document<unknown, {}, VisitDocument, {}, {}> & Visit & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        bookingStats: any;
        revenueByMonth: any[];
    }>;
    getMostBookedRooms(): Promise<any[]>;
}
export {};
