import { Document, Schema as MongooseSchema } from 'mongoose';
export type BookingDocument = Booking & Document;
export declare class Booking {
    userId: MongooseSchema.Types.ObjectId;
    roomId: MongooseSchema.Types.ObjectId;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkIn: Date;
    checkOut: Date;
    numberOfGuests: number;
    totalPrice: number;
    status: string;
    specialRequests: string;
    adminResponse: string;
    adminNotes: string;
    paymentMethod: string;
    paymentStatus: string;
    paymentDetails: Record<string, any>;
}
export declare const BookingSchema: MongooseSchema<Booking, import("mongoose").Model<Booking, any, any, any, Document<unknown, any, Booking, any, {}> & Booking & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Booking, Document<unknown, {}, import("mongoose").FlatRecord<Booking>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Booking> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
