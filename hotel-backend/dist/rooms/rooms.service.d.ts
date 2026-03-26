import { Model } from 'mongoose';
import { Room, RoomDocument } from './schemas/room.schema';
import { CreateRoomDto } from './dto/create-room.dto';
export declare class RoomsService {
    private roomModel;
    constructor(roomModel: Model<RoomDocument>);
    findAll(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, RoomDocument, "find", {}>;
    findAllAdmin(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, RoomDocument, "find", {}>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    create(dto: CreateRoomDto): Promise<import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, dto: Partial<CreateRoomDto>): Promise<import("mongoose").Document<unknown, {}, RoomDocument, {}, {}> & Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
