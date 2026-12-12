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
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

/** Durata di un codice di accesso social: pochi secondi bastano per il reindirizzamento. */
const LOGIN_CODE_TTL_MS = 60_000;

@Injectable()
export class AuthService {
  /**
   * Codici monouso per il login social: il token JWT non passa più nell'URL.
   * La memoria è del singolo processo: con più istanze del backend serve uno
   * store condiviso (es. Redis).
   */
  private loginCodes = new Map<string, { token: string; expiresAt: number }>();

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

  /** Crea un codice monouso da scambiare con il token (POST /auth/exchange). */
  createLoginCode(token: string): string {
    this.purgeExpiredCodes();
    const code = randomBytes(32).toString('hex');
    this.loginCodes.set(code, { token, expiresAt: Date.now() + LOGIN_CODE_TTL_MS });
    return code;
  }

  /** Restituisce il token una sola volta; poi il codice non vale più. */
  consumeLoginCode(code: string): { token: string } {
    const entry = this.loginCodes.get(code);
    this.loginCodes.delete(code);
    if (!entry || entry.expiresAt < Date.now()) {
      throw new UnauthorizedException('Invalid or expired code');
    }
    return { token: entry.token };
  }

  private purgeExpiredCodes() {
    const now = Date.now();
    for (const [code, entry] of this.loginCodes) {
      if (entry.expiresAt < now) this.loginCodes.delete(code);
    }
  }

  generateToken(user: UserDocument): string {
    return this.jwtService.sign({
      sub: (user as any)._id.toString(),
      email: user.email,
      role: user.role,
    });
  }
}
