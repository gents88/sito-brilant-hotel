import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private readonly analyticsService;
    constructor(analyticsService: AnalyticsService);
    getDashboard(): Promise<{
        totalVisits: number;
        visitsBySource: any;
        recentVisits: (import("mongoose").Document<unknown, {}, import("./schemas/visit.schema").VisitDocument, {}, {}> & import("./schemas/visit.schema").Visit & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        })[];
        bookingStats: any;
        revenueByMonth: any[];
    }>;
    getMostBooked(): Promise<any[]>;
}
