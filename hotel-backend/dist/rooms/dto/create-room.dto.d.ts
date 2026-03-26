export declare class CreateRoomDto {
    name: string;
    description: string;
    pricePerNight: number;
    capacity: number;
    type: string;
    amenities?: string[];
    images?: string[];
    isAvailable?: boolean;
    roomNumber?: number;
    isActive?: boolean;
}
