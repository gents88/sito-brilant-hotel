import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../../core/services/rooms.service';
import { Room } from '../../../shared/models/models';

@Component({
  selector: 'app-rooms-management',
  standalone: true,
  imports: [TranslateModule, ReactiveFormsModule],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
      <h2>{{ 'admin.tabs.rooms' | translate }}</h2>
      <button class="btn btn-primary" (click)="openModal()">
        <i class="fas fa-plus"></i> {{ 'admin.room.addRoom' | translate }}
      </button>
    </div>

    @if (loading()) {
      <div class="text-center" style="padding:3rem;">
        <div class="loading-spinner" style="margin:0 auto;border-top-color:var(--primary)"></div>
      </div>
    } @else {
      <div class="admin-table-wrapper">
        <div style="overflow-x:auto;">
          <table class="admin-table">
            <thead><tr>
              <th>Name</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Price/night</th>
              <th>{{ 'admin.booking.status' | translate }}</th>
              <th>{{ 'admin.booking.actions' | translate }}</th>
            </tr></thead>
            <tbody>
              @for (r of rooms(); track r._id) {
                <tr>
                  <td><strong>{{ r.name }}</strong></td>
                  <td>{{ r.type }}</td>
                  <td>{{ r.capacity }}</td>
                  <td>&euro;{{ r.pricePerNight }}</td>
                  <td>
                    <span class="badge" [class]="r.isAvailable ? 'badge-confirmed' : 'badge-cancelled'">
                      {{ r.isAvailable ? 'Available' : 'Unavailable' }}
                    </span>
                  </td>
                  <td>
                    <div style="display:flex;gap:0.3rem;">
                      <button class="btn btn-sm btn-outline" (click)="openModal(r)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-danger" (click)="deleteRoom(r._id)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }

    <!-- Modal -->
    @if (showModal()) {
      <div class="modal-overlay" (click)="closeModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingId() ? ('admin.room.editRoom' | translate) : ('admin.room.addRoom' | translate) }}</h3>
            <button class="btn btn-sm btn-outline" (click)="closeModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <form [formGroup]="form" (ngSubmit)="save()" style="display:flex;flex-direction:column;gap:1rem;">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Name *</label>
                <input formControlName="name" class="form-control" type="text">
              </div>
              <div class="form-group">
                <label class="form-label">Type *</label>
                <select formControlName="type" class="form-control">
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="suite">Suite</option>
                  <option value="deluxe">Deluxe</option>
                  <option value="family">Family</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Price / night *</label>
                <input formControlName="pricePerNight" class="form-control" type="number" min="1">
              </div>
              <div class="form-group">
                <label class="form-label">Capacity *</label>
                <input formControlName="capacity" class="form-control" type="number" min="1">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-control" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Image URL (first image)</label>
              <input formControlName="imageUrl" class="form-control" type="text" placeholder="https://...">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:0.75rem;">
              <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving()">
                @if (saving()) { <i class="fas fa-spinner fa-spin"></i> } @else { <i class="fas fa-save"></i> }
                Save
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class RoomsManagementComponent implements OnInit {
  private service = inject(RoomsService);
  private fb      = inject(FormBuilder);

  loading   = signal(true);
  rooms     = signal<Room[]>([]);
  showModal = signal(false);
  editingId = signal('');
  saving    = signal(false);

  form = this.fb.group({
    name:          ['', Validators.required],
    type:          ['double', Validators.required],
    pricePerNight: [100, Validators.required],
    capacity:      [2, Validators.required],
    description:   [''],
    imageUrl:      [''],
  });

  ngOnInit() { this.load(); }

  load() {
    this.service.getAll().subscribe({
      next: (data: any) => {
        this.rooms.set(Array.isArray(data) ? data : (data?.data ?? []));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openModal(room?: Room) {
    if (room) {
      this.editingId.set(room._id);
      this.form.patchValue({
        name: room.name, type: room.type,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
        description: room.description,
        imageUrl: room.images?.[0] || '',
      });
    } else {
      this.editingId.set('');
      this.form.reset({ type: 'double', pricePerNight: 100, capacity: 2 });
    }
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    const payload: Partial<Room> = {
      name: v.name!, type: v.type as any, pricePerNight: v.pricePerNight!,
      capacity: v.capacity!, description: v.description!,
      images: v.imageUrl ? [v.imageUrl] : [],
    };
    const obs = this.editingId()
      ? this.service.update(this.editingId(), payload)
      : this.service.create(payload);
    obs.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  deleteRoom(id: string) {
    if (!confirm('Delete this room?')) return;
    this.service.delete(id).subscribe(() => this.load());
  }
}
