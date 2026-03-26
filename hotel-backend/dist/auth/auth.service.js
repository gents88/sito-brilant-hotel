"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const jwt_1 = require("@nestjs/jwt");
const bcrypt = require("bcryptjs");
const user_schema_1 = require("../users/schemas/user.schema");
let AuthService = class AuthService {
    constructor(userModel, jwtService) {
        this.userModel = userModel;
        this.jwtService = jwtService;
    }
    async signup(dto) {
        const exists = await this.userModel.findOne({ email: dto.email });
        if (exists)
            throw new common_1.ConflictException('Email already registered');
        const hashed = await bcrypt.hash(dto.password, 12);
        const user = await this.userModel.create({ ...dto, password: hashed });
        const token = this.generateToken(user);
        return { user, token };
    }
    async login(dto) {
        const user = await this.userModel.findOne({ email: dto.email });
        if (!user)
            throw new common_1.UnauthorizedException('Invalid credentials');
        if (!user.password) {
            throw new common_1.UnauthorizedException('This account uses social login. Please sign in with Google or Facebook.');
        }
        const valid = await bcrypt.compare(dto.password, user.password);
        if (!valid)
            throw new common_1.UnauthorizedException('Invalid credentials');
        const token = this.generateToken(user);
        return { user, token };
    }
    async getProfile(userId) {
        const user = await this.userModel.findById(userId).select('-password');
        if (!user)
            throw new common_1.NotFoundException('User not found');
        return user;
    }
    async validateOAuthUser(profile) {
        let user = await this.userModel.findOne({
            $or: [
                { provider: profile.provider, providerId: profile.providerId },
                { email: profile.email },
            ],
        });
        if (!user) {
            user = await this.userModel.create({
                name: profile.name,
                email: profile.email,
                password: null,
                provider: profile.provider,
                providerId: profile.providerId,
                avatar: profile.avatar,
            });
        }
        else if (!user.providerId) {
            user.provider = profile.provider;
            user.providerId = profile.providerId;
            if (profile.avatar)
                user.avatar = profile.avatar;
            await user.save();
        }
        return user;
    }
    generateToken(user) {
        return this.jwtService.sign({
            sub: user._id.toString(),
            email: user.email,
            role: user.role,
        });
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        jwt_1.JwtService])
], AuthService);
//# sourceMappingURL=auth.service.js.map