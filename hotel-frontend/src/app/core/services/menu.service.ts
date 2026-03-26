import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { MenuItem } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class MenuService {
  private base = `${environment.apiUrl}/menu`;

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<MenuItem[]>(this.base);
  }

  getAllAdmin() {
    return this.http.get<MenuItem[]>(`${this.base}/admin/all`);
  }

  create(data: Partial<MenuItem>) {
    return this.http.post<MenuItem>(this.base, data);
  }

  update(id: string, data: Partial<MenuItem>) {
    return this.http.put<MenuItem>(`${this.base}/${id}`, data);
  }

  delete(id: string) {
    return this.http.delete(`${this.base}/${id}`);
  }
}
