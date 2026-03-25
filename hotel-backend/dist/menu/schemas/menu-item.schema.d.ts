import { Document } from 'mongoose';
export type MenuItemDocument = MenuItem & Document;
export declare class MenuItem {
    name: string;
    description: string;
    price: number;
    category: string;
    allergens: string[];
    image: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isVegan: boolean;
}
export declare const MenuItemSchema: import("mongoose").Schema<MenuItem, import("mongoose").Model<MenuItem, any, any, any, Document<unknown, any, MenuItem, any, {}> & MenuItem & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, MenuItem, Document<unknown, {}, import("mongoose").FlatRecord<MenuItem>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<MenuItem> & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>;
