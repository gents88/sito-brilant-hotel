import { MenuService } from './menu.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
export declare class MenuController {
    private readonly menuService;
    constructor(menuService: MenuService);
    findAll(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, import("./schemas/menu-item.schema").MenuItemDocument, "find", {}>;
    findAllAdmin(): import("mongoose").Query<(import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[], import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, {}, import("./schemas/menu-item.schema").MenuItemDocument, "find", {}>;
    create(dto: CreateMenuItemDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    update(id: string, dto: Partial<CreateMenuItemDto>): Promise<import("mongoose").Document<unknown, {}, import("./schemas/menu-item.schema").MenuItemDocument, {}, {}> & import("./schemas/menu-item.schema").MenuItem & import("mongoose").Document<import("mongoose").Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
