import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from '../users/schemas/user.schema';
import { LoginCode } from './schemas/login-code.schema';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

/** Durata di un codice di accesso social: pochi secondi bastano per il reindirizzamento. */
const LOGIN_CODE_TTL_MS = 60_000;

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(LoginCode.name) private loginCodeModel: Model<LoginCode>,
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
    emailVerified?: boolean;
  }): Promise<UserDocument> {
    let user = await this.userModel.findOne({
      provider: profile.provider,
      providerId: profile.providerId,
    });

    if (!user) {
      const sameEmail = await this.userModel.findOne({ email: profile.email.toLowerCase() });
      if (sameEmail) {
        // Un account con la stessa email esiste già: lo si collega solo se il provider
        // garantisce che l'email è verificata, altrimenti chiunque potrebbe prenderne il controllo.
        if (!profile.emailVerified) {
          throw new UnauthorizedException(
            'An account with this email already exists. Sign in with your password.',
          );
        }
        user = sameEmail;
      }
    }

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

  /** Crea un codice monouso da scambiare con il token (POST /auth/exchange). Salvato su MongoDB, valido per tutte le istanze. */
  async createLoginCode(token: string): Promise<string> {
    const code = randomBytes(32).toString('hex');
    await this.loginCodeModel.create({ code, token, expiresAt: new Date(Date.now() + LOGIN_CODE_TTL_MS) });
    return code;
  }

  /** Restituisce il token una sola volta (cancellazione atomica); poi il codice non vale più. */
  async consumeLoginCode(code: string): Promise<{ token: string }> {
    const entry = await this.loginCodeModel.findOneAndDelete({ code }).lean();
    if (!entry || entry.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Invalid or expired code');
    }
    return { token: entry.token };
  }

  generateToken(user: UserDocument): string {
    return this.jwtService.sign({
      sub: (user as any)._id.toString(),
      email: user.email,
      role: user.role,
    });
  }
}
