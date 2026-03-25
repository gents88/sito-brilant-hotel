import { Component, OnInit, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { AnalyticsService } from '../../../core/services/analytics.service';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,
  imports: [TranslateModule, DecimalPipe],
  template: `
    <div class="analytics-page">
      <h2>{{ 'admin.dashboard' | translate }}</h2>

      @if (loading()) {
        <div class="loading">⏳ {{ 'admin.loading' | translate }}</div>
      } @else {
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-icon">👁️</div>
            <div class="kpi-value">{{ data()?.totalVisits || 0 }}</div>
            <div class="kpi-label">{{ 'admin.analytics.total_visits' | translate }}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">📋</div>
            <div class="kpi-value">{{ totalBookings() }}</div>
            <div class="kpi-label">{{ 'admin.analytics.total_bookings' | translate }}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">✅</div>
            <div class="kpi-value">{{ data()?.bookingStats?.['confirmed'] || 0 }}</div>
            <div class="kpi-label">{{ 'admin.analytics.confirmed' | translate }}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-icon">⏳</div>
            <div class="kpi-value">{{ data()?.bookingStats?.['pending'] || 0 }}</div>
            <div class="kpi-label">{{ 'admin.analytics.pending' | translate }}</div>
          </div>
        </div>

        <!-- Traffic Sources -->
        <div class="section-grid">
          <div class="card">
            <h3>{{ 'admin.analytics.traffic_sources' | translate }}</h3>
            <div class="sources-list">
              @for (src of trafficSources(); track src.label) {
                <div class="source-row">
                  <span class="source-label">{{ src.icon }} {{ src.label }}</span>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="src.pct"></div>
                  </div>
                  <span class="source-count">{{ src.count }}</span>
                </div>
              }
            </div>
          </div>

          <!-- Revenue by Month -->
          <div class="card">
            <h3>{{ 'admin.analytics.revenue' | translate }}</h3>
            <div class="revenue-list">
              @for (m of data()?.revenueByMonth; track m._id) {
                <div class="revenue-row">
                  <span>{{ m._id }}</span>
                  <div class="bar-container">
                    <div class="revenue-bar" [style.width.%]="getRevenuePct(m.revenue)"></div>
                  </div>
                  <span class="rev-value">€{{ m.revenue | number:'1.0-0' }}</span>
                </div>
              }
              @if (!data()?.revenueByMonth?.length) {
                <p class="empty">{{ 'admin.no_data' | translate }}</p>
              }
            </div>
          </div>
        </div>

        <!-- Top Rooms -->
        @if (topRooms().length) {
          <div class="card">
            <h3>{{ 'admin.analytics.top_rooms' | translate }}</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th>{{ 'admin.room.name' | translate }}</th>
                  <th>{{ 'admin.analytics.bookings' | translate }}</th>
                  <th>{{ 'admin.analytics.revenue' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                @for (r of topRooms(); track r._id) {
                  <tr>
                    <td>{{ r.room?.name }}</td>
                    <td>{{ r.count }}</td>
                    <td>€{{ r.revenue | number:'1.0-0' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .analytics-page h2 { color: #d4af37; font-family: 'Playfair Display', serif; margin: 0 0 2rem; }
    .loading { color: #888; padding: 3rem; text-align: center; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1.25rem; margin-bottom: 2rem; }
    .kpi-card {
      background: #131825;
      border: 1px solid rgba(212,175,55,0.12);
      border-radius: 12px;
      padding: 1.5rem;
      text-align: center;
    }
    .kpi-icon { font-size: 1.8rem; margin-bottom: 0.5rem; }
    .kpi-value { color: #d4af37; font-size: 2.2rem; font-weight: 700; font-family: 'Playfair Display', serif; }
    .kpi-label { color: #888; font-size: 0.8rem; margin-top: 0.25rem; }
    .section-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .card { background: #131825; border: 1px solid rgba(212,175,55,0.1); border-radius: 12px; padding: 1.5rem; }
    .card h3 { color: #e0e0e0; margin: 0 0 1.25rem; font-size: 0.95rem; }
    .sources-list { display: flex; flex-direction: column; gap: 1rem; }
    .source-row { display: flex; align-items: center; gap: 0.75rem; }
    .source-label { color: #aaa; font-size: 0.85rem; width: 80px; flex-shrink: 0; }
    .progress-bar { flex: 1; height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; }
    .progress-fill { height: 100%; background: linear-gradient(90deg, #d4af37, #c9a227); border-radius: 4px; transition: width 0.5s; }
    .source-count { color: #d4af37; font-size: 0.85rem; font-weight: 600; width: 30px; text-align: right; }
    .revenue-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .revenue-row { display: flex; align-items: center; gap: 0.75rem; }
    .revenue-row > span:first-child { color: #888; font-size: 0.8rem; width: 65px; flex-shrink: 0; }
    .bar-container { flex: 1; height: 8px; background: rgba(255,255,255,0.05); border-radius: 4px; overflow: hidden; }
    .revenue-bar { height: 100%; background: rgba(212,175,55,0.6); border-radius: 4px; }
    .rev-value { color: #d4af37; font-size: 0.8rem; font-weight: 600; width: 70px; text-align: right; }
    .empty { color: #666; font-size: 0.875rem; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { color: #888; font-size: 0.8rem; text-align: left; padding: 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.05); }
    .data-table td { color: #e0e0e0; font-size: 0.875rem; padding: 0.75rem 0.5rem; border-bottom: 1px solid rgba(255,255,255,0.03); }
    @media (max-width: 768px) { .section-grid { grid-template-columns: 1fr; } }
  `],
})
export class AdminAnalyticsComponent implements OnInit {
  loading = signal(true);
  data = signal<any>(null);
  topRooms = signal<any[]>([]);
  totalBookings = signal(0);
  trafficSources = signal<any[]>([]);

  constructor(private analyticsService: AnalyticsService) {}

  ngOnInit() {
    Promise.all([
      this.analyticsService.getDashboard().toPromise(),
      this.analyticsService.getTopRooms().toPromise(),
    ])
      .then(([dash, rooms]) => {
        this.data.set(dash);
        this.topRooms.set(rooms || []);

        // Compute total bookings
        const stats = dash?.bookingStats || {};
        this.totalBookings.set(Object.values(stats).reduce((a: any, b: any) => a + b, 0) as number);

        // Traffic sources with percentages
        const sources = dash?.visitsBySource || {};
        const total = Object.values(sources).reduce((a: any, b: any) => a + b, 0) as number;
        const icons: Record<string, string> = { direct: '🔗', search: '🔍', social: '📱', referral: '↗️' };
        this.trafficSources.set(
          Object.entries(sources).map(([label, count]: any) => ({
            label,
            icon: icons[label] || '🌐',
            count,
            pct: total ? Math.round((count / total) * 100) : 0,
          })),
        );

        this.loading.set(false);
      })
      .catch(() => this.loading.set(false));
  }

  getRevenuePct(value: number): number {
    const months = this.data()?.revenueByMonth || [];
    const max = Math.max(...months.map((m: any) => m.revenue), 1);
    return Math.round((value / max) * 100);
  }
}
