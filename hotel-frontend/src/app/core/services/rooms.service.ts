import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Room } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class RoomsService {
  private base = `${environment.apiUrl}/rooms`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Room[]>(this.base);
  }

  getAllAdmin() {
    return this.http.get<Room[]>(`${this.base}/admin/all`);
  }

  getOne(id: string) {
    return this.http.get<Room>(`${this.base}/${id}`);
  }

  create(data: Partial<Room>) {
    return this.http.post<Room>(this.base, data);
  }

  update(id: string, data: Partial<Room>) {
    return this.http.put<Room>(`${this.base}/${id}`, data);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
