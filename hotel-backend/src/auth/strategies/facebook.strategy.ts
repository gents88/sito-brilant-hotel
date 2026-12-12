import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(
    configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      clientID: configService.get<string>('FACEBOOK_APP_ID') || 'FACEBOOK_APP_ID_PLACEHOLDER',
      clientSecret: configService.get<string>('FACEBOOK_APP_SECRET') || 'FACEBOOK_APP_SECRET_PLACEHOLDER',
      callbackURL:
        configService.get<string>('FACEBOOK_CALLBACK_URL') ||
        'http://localhost:3000/auth/facebook/callback',
      profileFields: ['id', 'emails', 'name', 'photos'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
    done: (err: any, user?: any) => void,
  ): Promise<void> {
    const user = await this.authService.validateOAuthUser({
      provider: 'facebook',
      providerId: profile.id,
      email:
        profile.emails?.[0]?.value || `fb_${profile.id}@facebook.placeholder`,
      name:
        `${profile.name?.givenName || ''} ${profile.name?.familyName || ''}`.trim() ||
        profile.id,
      avatar: profile.photos?.[0]?.value,
      // Facebook non garantisce che l'email sia verificata: niente collegamento automatico
      emailVerified: false,
    });
    done(null, user);
  }
}
