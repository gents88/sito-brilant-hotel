import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Booking, PaymentMethod } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class BookingsService {
  private base = `${environment.apiUrl}/bookings`;

  constructor(private http: HttpClient) {}

  create(data: {
    roomId: string;
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
    checkIn: string;
    checkOut: string;
    numberOfGuests: number;
    specialRequests?: string;
    paymentMethod?: PaymentMethod;
  }) {
    return this.http.post<Booking>(this.base, data);
  }

  getAll() {
    return this.http.get<Booking[]>(this.base);
  }

  getByUser(userId: string) {
    return this.http.get<Booking[]>(`${this.base}/user/${userId}`);
  }

  updateStatus(id: string, status: string) {
    return this.http.patch<Booking>(`${this.base}/${id}/status`, { status });
  }

  respond(id: string, adminResponse: string) {
    return this.http.patch<Booking>(`${this.base}/${id}/respond`, { adminResponse });
  }

  updateNotes(id: string, adminNotes: string) {
    return this.http.patch<Booking>(`${this.base}/${id}/notes`, { adminNotes });
  }
}

