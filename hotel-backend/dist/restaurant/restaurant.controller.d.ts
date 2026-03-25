import { RestaurantService } from './restaurant.service';
import { CreateReservationDto } from './dto/create-reservation.dto';
export declare class RestaurantController {
    private readonly restaurantService;
    constructor(restaurantService: RestaurantService);
    create(dto: CreateReservationDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/reservation.schema").ReservationDocument, {}, {}> & import("./schemas/reservation.schema").Reservation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    findAll(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, import("./schemas/reservation.schema").ReservationDocument, {}, {}> & import("./schemas/reservation.schema").Reservation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, import("./schemas/reservation.schema").ReservationDocument, {}, {}> & import("./schemas/reservation.schema").Reservation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, import("./schemas/reservation.schema").ReservationDocument, "find", {}>;
    updateStatus(id: string, status: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/reservation.schema").ReservationDocument, {}, {}> & import("./schemas/reservation.schema").Reservation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    respond(id: string, adminResponse: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/reservation.schema").ReservationDocument, {}, {}> & import("./schemas/reservation.schema").Reservation & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
}
