import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentsService } from '../../../core/services/payments.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-card-payment',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  template: `
    <div class="page-header">
      <h1><i class="fas fa-credit-card"></i> {{ 'booking.card' | translate }}</h1>
    </div>

    <section class="section">
      <div class="section-container" style="max-width:560px;">
        <div style="background:var(--bg-white);border-radius:var(--radius-lg);padding:2rem;box-shadow:0 4px 20px var(--shadow);">
          <h3 style="margin-bottom:0.5rem;">{{ 'booking.securePayment' | translate }}</h3>
          <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:1.5rem;">
            <i class="fas fa-lock" style="color:var(--accent);"></i> {{ 'booking.stripeInfo' | translate }}
          </p>

          <!-- Stripe Card Element mount point -->
          <div style="margin-bottom:1.5rem;">
            <label class="form-label">{{ 'booking.cardDetails' | translate }}</label>
            <div id="card-element" style="padding:0.75rem 1rem;border:1px solid var(--border);border-radius:var(--radius-md);background:var(--bg-secondary);min-height:42px;">
              @if (!stripeLoaded()) {
                <span style="color:var(--text-secondary);font-size:0.85rem;">Loading secure card form...</span>
              }
            </div>
            @if (cardError()) {
              <p style="color:var(--danger);font-size:0.85rem;margin-top:0.5rem;">{{ cardError() }}</p>
            }
          </div>

          @if (error()) {
            <div style="color:var(--danger);font-size:0.9rem;margin-bottom:1rem;padding:0.75rem;background:rgba(220,53,69,0.08);border-radius:var(--radius-md);">
              <i class="fas fa-exclamation-triangle"></i> {{ error() }}
            </div>
          }

          @if (success()) {
            <div style="text-align:center;padding:2rem 0;">
              <div style="font-size:3rem;color:var(--success,#28a745);margin-bottom:1rem;"><i class="fas fa-check-circle"></i></div>
              <h3>{{ 'booking.paymentSuccess' | translate }}</h3>
              <p style="color:var(--text-secondary);margin-bottom:1.5rem;">{{ 'booking.paymentSuccessText' | translate }}</p>
              <a routerLink="/" class="btn btn-primary">
                <i class="fas fa-home"></i> Home
              </a>
            </div>
          } @else {
            <div style="display:flex;gap:1rem;">
              <a routerLink="/prenota" class="btn btn-outline">
                <i class="fas fa-arrow-left"></i> {{ 'booking.back' | translate }}
              </a>
              <button class="btn btn-accent btn-lg" style="flex:1;" (click)="pay()" [disabled]="paying() || !stripeLoaded()">
                @if (paying()) {
                  <i class="fas fa-spinner fa-spin"></i>
                } @else {
                  <i class="fas fa-lock"></i>
                }
                {{ 'booking.payNow' | translate }}
              </button>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class CardPaymentComponent implements OnInit, OnDestroy {
  private paymentsService = inject(PaymentsService);
  private router          = inject(Router);

  stripeLoaded = signal(false);
  paying       = signal(false);
  success      = signal(false);
  error        = signal('');
  cardError    = signal('');

  private stripe: any = null;
  private cardElement: any = null;
  private clientSecret = '';
  private bookingId    = '';

  ngOnInit() {
    this.clientSecret = sessionStorage.getItem('stripe_client_secret') || '';
    this.bookingId    = sessionStorage.getItem('booking_id') || '';

    if (!this.clientSecret || !this.bookingId) {
      this.router.navigate(['/prenota']);
      return;
    }

    this.loadStripe();
  }

  ngOnDestroy() {
    if (this.cardElement) {
      this.cardElement.destroy();
    }
  }

  private async loadStripe() {
    try {
      // Load Stripe.js dynamically
      const { loadStripe } = await import('@stripe/stripe-js');
      const stripePublicKey = environment.stripePublicKey || '';
      if (!stripePublicKey) {
        this.error.set('Stripe is not configured. Please use another payment method.');
        return;
      }
      this.stripe = await loadStripe(stripePublicKey);
      if (!this.stripe) {
        this.error.set('Failed to load payment provider.');
        return;
      }

      const elements = this.stripe.elements();
      this.cardElement = elements.create('card', {
        style: {
          base: { fontSize: '15px', color: '#333', '::placeholder': { color: '#aab7c4' } },
          invalid: { color: 'var(--danger)' },
        },
      });
      this.cardElement.mount('#card-element');
      this.cardElement.on('change', (event: any) => {
        this.cardError.set(event.error ? event.error.message : '');
      });
      this.stripeLoaded.set(true);
    } catch {
      this.error.set('Failed to initialize payment form. Please try again.');
    }
  }

  async pay() {
    if (!this.stripe || !this.cardElement) return;
    this.paying.set(true);
    this.error.set('');

    const { error, paymentIntent } = await this.stripe.confirmCardPayment(this.clientSecret, {
      payment_method: { card: this.cardElement },
    });

    if (error) {
      this.error.set(error.message || 'Payment failed. Please try again.');
      this.paying.set(false);
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      this.paymentsService.confirmCardPayment(this.bookingId, paymentIntent.id).subscribe({
        next: () => {
          sessionStorage.removeItem('stripe_client_secret');
          sessionStorage.removeItem('booking_id');
          this.success.set(true);
          this.paying.set(false);
        },
        error: () => {
          this.success.set(true); // Payment succeeded even if backend confirm fails
          this.paying.set(false);
        },
      });
    } else {
      this.error.set('Payment was not completed. Please try again.');
      this.paying.set(false);
    }
  }
}
