import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from '../../analytics/analytics.service';

@Injectable()
export class AnalyticsMiddleware implements NestMiddleware {
  constructor(private readonly analyticsService: AnalyticsService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const skipPaths = ['/api/analytics', '/favicon.ico'];
    const shouldSkip = skipPaths.some((p) => req.path.startsWith(p));

    if (!shouldSkip && req.method === 'GET') {
      const ip =
        (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
        req.socket?.remoteAddress ||
        'unknown';

      const referer = String(req.headers['referer'] || req.headers['referrer'] || '');
      let source = 'direct';
      if (referer) {
        if (/google|bing|yahoo|duckduckgo/i.test(referer)) source = 'search';
        else if (/facebook|instagram|twitter|linkedin|tiktok/i.test(referer)) source = 'social';
        else source = 'referral';
      }

      this.analyticsService
        .trackVisit({
          ip,
          path: req.path,
          source,
          userAgent: req.headers['user-agent'] || '',
        })
        .catch(() => {});
    }

    next();
  }
}
