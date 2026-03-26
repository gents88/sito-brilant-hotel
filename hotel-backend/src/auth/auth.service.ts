import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../users/schemas/user.schema';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const exists = await this.userModel.findOne({ email: dto.email });
    if (exists) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.userModel.create({ ...dto, password: hashed });

    const token = this.generateToken(user);
    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    if (!user.password) {
      throw new UnauthorizedException(
        'This account uses social login. Please sign in with Google or Facebook.',
      );
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const token = this.generateToken(user);
    return { user, token };
  }

  async getProfile(userId: string) {
    const user = await this.userModel.findById(userId).select('-password');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async validateOAuthUser(profile: {
    provider: string;
    providerId: string;
    email: string;
    name: string;
    avatar?: string;
  }): Promise<UserDocument> {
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
    } else if (!user.providerId) {
      // Link OAuth provider to existing local account
      (user as any).provider = profile.provider;
      (user as any).providerId = profile.providerId;
      if (profile.avatar) (user as any).avatar = profile.avatar;
      await user.save();
    }

    return user;
  }

  generateToken(user: UserDocument): string {
    return this.jwtService.sign({
      sub: (user as any)._id.toString(),
      email: user.email,
      role: user.role,
    });
  }
}
