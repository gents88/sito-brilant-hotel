import { ConfigService } from '@nestjs/config';

/**
 * Restituisce il segreto di firma dei JWT, oppure ferma l'avvio dell'app.
 * Non esiste un valore di ripiego: con un segreto noto chiunque potrebbe firmare
 * un token da admin.
 */
export function getJwtSecret(configService: ConfigService): string {
  const secret = configService.get<string>('JWT_SECRET');
  if (!secret || secret.trim().length < 16) {
    throw new Error(
      'JWT_SECRET mancante o troppo corto (minimo 16 caratteri). ' +
        'Impostalo nel file .env del backend prima di avviare l\'app.',
    );
  }
  return secret;
}
