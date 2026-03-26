import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { IbanDetails } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private base = `${environment.apiUrl}/payments`;

  constructor(private http: HttpClient) {}

  getIbanDetails() {
    return this.http.get<IbanDetails>(`${this.base}/iban/details`);
  }

  createPaypalOrder(bookingId: string) {
    return this.http.post<{ orderId: string; approvalUrl: string }>(
      `${this.base}/paypal/create`,
      { bookingId },
    );
  }

  capturePaypalOrder(bookingId: string, orderId: string) {
    return this.http.post<{ success: boolean; status: string }>(
      `${this.base}/paypal/capture`,
      { bookingId, orderId },
    );
  }

  createCardPaymentIntent(bookingId: string) {
    return this.http.post<{ clientSecret: string }>(
      `${this.base}/card/create-intent`,
      { bookingId },
    );
  }

  confirmCardPayment(bookingId: string, paymentIntentId: string) {
    return this.http.post<{ success: boolean }>(
      `${this.base}/card/confirm`,
      { bookingId, paymentIntentId },
    );
  }

  getAdminPayments(status?: string) {
    const params = status ? `?status=${encodeURIComponent(status)}` : '';
    return this.http.get<any[]>(`${this.base}/admin/list${params}`);
  }

  confirmIban(bookingId: string) {
    return this.http.patch<any>(`${this.base}/iban/${bookingId}/confirm`, {});
  }
}
