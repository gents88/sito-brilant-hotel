import { Document } from 'mongoose';
export type RoomDocument = Room & Document;
export declare class Room {
    name: string;
    description: string;
    pricePerNight: number;
    capacity: number;
    type: string;
    amenities: string[];
    images: string[];
    isAvailable: boolean;
    roomNumber: number;
    rating: number;
    isActive: boolean;
}
export declare const RoomSchema: import("mongoose").Schema<Room, import("mongoose").Model<Room, any, any, any, Document<unknown, any, Room, any, {}> & Room & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Room, Document<unknown, {}, import("mongoose").FlatRecord<Room>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Room> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
