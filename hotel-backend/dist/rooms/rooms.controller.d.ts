import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
export declare class RoomsController {
    private readonly roomsService;
    constructor(roomsService: RoomsService);
    findAll(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, import("./schemas/room.schema").RoomDocument, "find", {}>;
    findAllAdmin(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, import("./schemas/room.schema").RoomDocument, "find", {}>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    create(dto: CreateRoomDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, dto: Partial<CreateRoomDto>): Promise<import("mongoose").Document<unknown, {}, import("./schemas/room.schema").RoomDocument, {}, {}> & import("./schemas/room.schema").Room & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
