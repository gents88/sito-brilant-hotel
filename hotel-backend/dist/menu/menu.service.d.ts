import { Model } from 'mongoose';
import { MenuItem, MenuItemDocument } from './schemas/menu-item.schema';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
export declare class MenuService {
    private menuModel;
    constructor(menuModel: Model<MenuItemDocument>);
    findAll(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, MenuItemDocument, "find", {}>;
    findAllAdmin(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, MenuItemDocument, "find", {}>;
    create(dto: CreateMenuItemDto): Promise<import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, dto: Partial<CreateMenuItemDto>): Promise<import("mongoose").Document<unknown, {}, MenuItemDocument, {}, {}> & MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
