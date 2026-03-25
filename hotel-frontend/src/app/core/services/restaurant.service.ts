import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Reservation } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class RestaurantService {
  private base = `${environment.apiUrl}/reservations`;

  constructor(private http: HttpClient) {}

  create(data: {
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
    date: string;
    time: string;
    numberOfGuests: number;
    specialRequests?: string;
  }) {
    return this.http.post<Reservation>(this.base, data);
  }

  getAll() {
    return this.http.get<Reservation[]>(this.base);
  }

  updateStatus(id: string, status: string) {
    return this.http.patch<Reservation>(`${this.base}/${id}/status`, { status });
  }

  respond(id: string, adminResponse: string) {
    return this.http.patch<Reservation>(`${this.base}/${id}/respond`, { adminResponse });
  }
}
