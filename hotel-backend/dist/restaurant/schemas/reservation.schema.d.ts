import { Document } from 'mongoose';
export type ReservationDocument = Reservation & Document;
export declare class Reservation {
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    date: Date;
    time: string;
    numberOfGuests: number;
    specialRequests: string;
    status: string;
    adminResponse: string;
}
export declare const ReservationSchema: import("mongoose").Schema<Reservation, import("mongoose").Model<Reservation, any, any, any, Document<unknown, any, Reservation, any, {}> & Reservation & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Reservation, Document<unknown, {}, import("mongoose").FlatRecord<Reservation>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Reservation> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
