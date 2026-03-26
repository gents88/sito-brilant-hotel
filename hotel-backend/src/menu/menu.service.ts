import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { MenuItem, MenuItemDocument } from './schemas/menu-item.schema';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(@InjectModel(MenuItem.name) private menuModel: Model<MenuItemDocument>) {}

  findAll() {
    return this.menuModel.find({ isAvailable: true }).sort({ category: 1 });
  }

  findAllAdmin() {
    return this.menuModel.find().sort({ category: 1 });
  }

  async create(dto: CreateMenuItemDto) {
    return this.menuModel.create(dto);
  }

  async update(id: string, dto: Partial<CreateMenuItemDto>) {
    const item = await this.menuModel.findByIdAndUpdate(id, dto, { new: true });
    if (!item) throw new NotFoundException('Menu item not found');
    return item;
  }

  async remove(id: string) {
    const item = await this.menuModel.findByIdAndDelete(id);
    if (!item) throw new NotFoundException('Menu item not found');
    return { message: 'Menu item deleted' };
  }
}
