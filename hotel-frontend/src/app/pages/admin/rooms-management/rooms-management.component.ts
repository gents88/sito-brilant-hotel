import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../../core/services/rooms.service';
import { Room } from '../../../shared/models/models';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-rooms-management',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, NgClass],
  template: `
    <div class="mgmt-page">
      <div class="mgmt-header">
        <h2>🛏️ {{ 'admin.nav.rooms' | translate }}</h2>
        <button class="btn-add" (click)="openForm()">+ {{ 'admin.room.add' | translate }}</button>
      </div>

      @if (showForm()) {
        <div class="modal-overlay" (click)="closeForm()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>{{ editingId() ? ('admin.room.edit' | translate) : ('admin.room.add' | translate) }}</h3>
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="form-grid">
                <div class="form-group">
                  <label>{{ 'form.name' | translate }} *</label>
                  <input formControlName="name" type="text" />
                </div>
                <div class="form-group">
                  <label>{{ 'admin.room.type' | translate }} *</label>
                  <select formControlName="type">
                    <option value="single">Single</option>
                    <option value="double">Double</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                    <option value="family">Family</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>{{ 'admin.room.price' | translate }} *</label>
                  <input formControlName="pricePerNight" type="number" min="1" />
                </div>
                <div class="form-group">
                  <label>{{ 'admin.room.capacity' | translate }} *</label>
                  <input formControlName="capacity" type="number" min="1" />
                </div>
              </div>
              <div class="form-group">
                <label>{{ 'admin.room.description' | translate }} *</label>
                <textarea formControlName="description" rows="3"></textarea>
              </div>
              <div class="form-group">
                <label>{{ 'admin.room.amenities' | translate }}</label>
                <input formControlName="amenitiesStr" type="text" placeholder="WiFi, Pool, AC..." />
                <small>{{ 'admin.room.amenities_hint' | translate }}</small>
              </div>
              <div class="modal-actions">
                <button type="button" class="btn-cancel" (click)="closeForm()">{{ 'admin.cancel' | translate }}</button>
                <button type="submit" class="btn-save" [disabled]="form.invalid || saving()">
                  {{ saving() ? '⏳' : '💾' }} {{ 'admin.save' | translate }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      @if (loading()) {
        <div class="loading">⏳ {{ 'admin.loading' | translate }}</div>
      } @else {
        <div class="data-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>{{ 'admin.room.name' | translate }}</th>
                <th>{{ 'admin.room.type' | translate }}</th>
                <th>{{ 'admin.room.price' | translate }}</th>
                <th>{{ 'admin.room.capacity' | translate }}</th>
                <th>{{ 'admin.room.status' | translate }}</th>
                <th>{{ 'admin.actions' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              @for (room of rooms(); track room._id) {
                <tr>
                  <td>{{ room.name }}</td>
                  <td><span class="badge-type">{{ room.type }}</span></td>
                  <td>€{{ room.pricePerNight }}</td>
                  <td>👥 {{ room.capacity }}</td>
                  <td>
                    <span [ngClass]="room.isAvailable ? 'badge-available' : 'badge-unavailable'">
                      {{ room.isAvailable ? '✅' : '❌' }}
                    </span>
                  </td>
                  <td class="actions">
                    <button class="btn-edit" (click)="editRoom(room)">✏️</button>
                    <button class="btn-delete" (click)="deleteRoom(room._id)">🗑️</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          @if (!rooms().length) {
            <div class="empty">{{ 'admin.no_data' | translate }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .mgmt-page h2 { color: #d4af37; font-family: 'Playfair Display', serif; margin: 0; }
    .mgmt-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .btn-add { padding: 0.6rem 1.5rem; background: #d4af37; color: #0f141e; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
    .btn-add:hover { background: #c9a227; }
    .loading { color: #888; padding: 3rem; text-align: center; }
    .data-table-wrap { overflow-x: auto; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { color: #888; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; padding: 0.75rem; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.06); }
    .data-table td { color: #e0e0e0; font-size: 0.875rem; padding: 0.875rem 0.75rem; border-bottom: 1px solid rgba(255,255,255,0.03); }
    .badge-type { padding: 2px 10px; background: rgba(212,175,55,0.12); border-radius: 10px; color: #d4af37; font-size: 0.75rem; text-transform: capitalize; }
    .badge-available { color: #2ecc71; }
    .badge-unavailable { color: #e74c3c; }
    .actions { display: flex; gap: 0.5rem; }
    .btn-edit, .btn-delete { background: none; border: none; cursor: pointer; font-size: 1rem; opacity: 0.6; transition: opacity 0.2s; }
    .btn-edit:hover, .btn-delete:hover { opacity: 1; }
    .empty { text-align: center; padding: 3rem; color: #666; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
    .modal { background: #131825; border: 1px solid rgba(212,175,55,0.2); border-radius: 16px; padding: 2rem; width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; }
    .modal h3 { color: #d4af37; margin: 0 0 1.5rem; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem; }
    .form-group label { color: #aaa; font-size: 0.85rem; }
    .form-group small { color: #666; font-size: 0.75rem; }
    .form-group input, .form-group select, .form-group textarea {
      background: #0f141e; border: 1px solid rgba(212,175,55,0.15); border-radius: 8px; padding: 0.7rem 1rem; color: #e0e0e0; font-size: 0.9rem;
    }
    .form-group textarea { resize: vertical; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
    .btn-cancel { padding: 0.7rem 1.5rem; background: transparent; border: 1px solid rgba(255,255,255,0.15); color: #aaa; border-radius: 8px; cursor: pointer; }
    .btn-save { padding: 0.7rem 1.5rem; background: #d4af37; color: #0f141e; border: none; border-radius: 8px; font-weight: 700; cursor: pointer; }
    .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
  `],
})
export class RoomsManagementComponent implements OnInit {
  rooms = signal<Room[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  form = inject(FormBuilder).group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    pricePerNight: [0, [Validators.required, Validators.min(1)]],
    capacity: [1, [Validators.required, Validators.min(1)]],
    type: ['double', Validators.required],
    amenitiesStr: [''],
    isAvailable: [true],
  });

  constructor(private roomsService: RoomsService) {}

  ngOnInit() {
    this.loadRooms();
  }

  loadRooms() {
    this.loading.set(true);
    this.roomsService.getAll().subscribe({
      next: (r) => { this.rooms.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form.reset({ type: 'double', capacity: 1, pricePerNight: 1, isAvailable: true });
    this.showForm.set(true);
  }

  editRoom(room: Room) {
    this.editingId.set(room._id);
    this.form.patchValue({
      ...room,
      amenitiesStr: room.amenities?.join(', ') || '',
    });
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val: any = { ...this.form.value };
    val.amenities = val.amenitiesStr?.split(',').map((s: string) => s.trim()).filter(Boolean) || [];
    delete val.amenitiesStr;

    const op = this.editingId()
      ? this.roomsService.update(this.editingId()!, val)
      : this.roomsService.create(val);

    op.subscribe({
      next: () => { this.saving.set(false); this.closeForm(); this.loadRooms(); },
      error: () => this.saving.set(false),
    });
  }

  deleteRoom(id: string) {
    if (!confirm('Delete this room?')) return;
    this.roomsService.delete(id).subscribe({ next: () => this.loadRooms() });
  }
}
