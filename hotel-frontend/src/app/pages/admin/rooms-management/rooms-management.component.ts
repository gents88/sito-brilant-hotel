import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RoomsService } from '../../../core/services/rooms.service';
import { UploadService } from '../../../core/services/upload.service';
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
              <th>Availability</th>
              <th>Active</th>
              <th>{{ 'admin.booking.actions' | translate }}</th>
            </tr></thead>
            <tbody>
              @for (r of rooms(); track r._id) {
                <tr [style.opacity]="r.isActive === false ? '0.55' : '1'">
                  <td>
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                      @if (r.images[0]) {
                        <img [src]="r.images[0]" alt="" width="40" height="40" loading="lazy" style="width:40px;height:40px;object-fit:cover;border-radius:4px;">
                      }
                      <strong>{{ r.name }}</strong>
                    </div>
                  </td>
                  <td>{{ r.type }}</td>
                  <td>{{ r.capacity }}</td>
                  <td>&euro;{{ r.pricePerNight }}</td>
                  <td>
                    <span class="badge" [class]="r.isAvailable ? 'badge-confirmed' : 'badge-cancelled'">
                      {{ r.isAvailable ? 'Available' : 'Unavailable' }}
                    </span>
                  </td>
                  <td>
                    <button class="btn btn-sm" [class]="r.isActive !== false ? 'btn-success' : 'btn-outline'"
                            (click)="toggleActive(r)" title="Toggle active">
                      <i class="fas" [class]="r.isActive !== false ? 'fa-eye' : 'fa-eye-slash'"></i>
                    </button>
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
        <div class="modal-content" (click)="$event.stopPropagation()" style="max-width:600px;">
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

            <!-- Image upload section -->
            <div class="form-group">
              <label class="form-label">Images</label>
              @if (currentImages().length) {
                <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.5rem;">
                  @for (img of currentImages(); track img; let i = $index) {
                    <div style="position:relative;">
                      <img [src]="img" alt="Room image" width="80" height="60" loading="lazy" style="width:80px;height:60px;object-fit:cover;border-radius:4px;border:1px solid var(--border);">
                      <button type="button" (click)="removeImage(i)"
                              style="position:absolute;top:-6px;right:-6px;background:var(--danger,#dc3545);color:white;border:none;border-radius:50%;width:18px;height:18px;font-size:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;">
                        &times;
                      </button>
                    </div>
                  }
                </div>
              }
              <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
                  <i class="fas fa-upload"></i> Upload image
                  <input type="file" accept="image/*" style="display:none;" (change)="onFileSelect($event)">
                </label>
                @if (uploading()) {
                  <span style="font-size:0.8rem;color:var(--text-secondary);"><i class="fas fa-spinner fa-spin"></i> Uploading…</span>
                }
                <span style="font-size:0.8rem;color:var(--text-secondary);">or</span>
                <input formControlName="imageUrl" class="form-control" type="text" placeholder="Paste image URL…" style="flex:1;min-width:160px;">
                <button type="button" class="btn btn-sm btn-outline" (click)="addImageUrl()" [disabled]="!form.value.imageUrl">Add URL</button>
              </div>
            </div>

            <div style="display:flex;align-items:center;gap:1rem;flex-wrap:wrap;">
              <label style="display:flex;align-items:center;gap:0.4rem;cursor:pointer;">
                <input formControlName="isAvailable" type="checkbox"> Available for booking
              </label>
              <label style="display:flex;align-items:center;gap:0.4rem;cursor:pointer;">
                <input formControlName="isActive" type="checkbox"> Visible to guests
              </label>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:0.75rem;">
              <button type="button" class="btn btn-outline" (click)="closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" [disabled]="form.invalid || saving() || uploading()">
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
  private service       = inject(RoomsService);
  private uploadService = inject(UploadService);
  private fb            = inject(FormBuilder);

  loading       = signal(true);
  rooms         = signal<Room[]>([]);
  showModal     = signal(false);
  editingId     = signal('');
  saving        = signal(false);
  uploading     = signal(false);
  currentImages = signal<string[]>([]);

  form = this.fb.group({
    name:          ['', Validators.required],
    type:          ['double', Validators.required],
    pricePerNight: [100, Validators.required],
    capacity:      [2, Validators.required],
    description:   [''],
    imageUrl:      [''],
    isAvailable:   [true],
    isActive:      [true],
  });

  ngOnInit() { this.load(); }

  load() {
    this.service.getAllAdmin().subscribe({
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
      this.currentImages.set([...(room.images ?? [])]);
      this.form.patchValue({
        name: room.name, type: room.type,
        pricePerNight: room.pricePerNight,
        capacity: room.capacity,
        description: room.description,
        imageUrl: '',
        isAvailable: room.isAvailable,
        isActive: room.isActive !== false,
      });
    } else {
      this.editingId.set('');
      this.currentImages.set([]);
      this.form.reset({ type: 'double', pricePerNight: 100, capacity: 2, isAvailable: true, isActive: true });
    }
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }

  onFileSelect(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploading.set(true);
    this.uploadService.uploadImage(file).subscribe({
      next: (res) => {
        this.currentImages.update(imgs => [...imgs, res.url]);
        this.uploading.set(false);
        input.value = '';
      },
      error: () => this.uploading.set(false),
    });
  }

  addImageUrl() {
    const url = this.form.value.imageUrl?.trim();
    if (!url) return;
    this.currentImages.update(imgs => [...imgs, url]);
    this.form.patchValue({ imageUrl: '' });
  }

  removeImage(index: number) {
    this.currentImages.update(imgs => imgs.filter((_, i) => i !== index));
  }

  toggleActive(room: Room) {
    const newState = room.isActive === false ? true : false;
    this.service.update(room._id, { isActive: newState }).subscribe(() => {
      this.rooms.update(list => list.map(r => r._id === room._id ? { ...r, isActive: newState } : r));
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    const payload: Partial<Room> = {
      name: v.name!, type: v.type as any, pricePerNight: v.pricePerNight!,
      capacity: v.capacity!, description: v.description!,
      images: [...this.currentImages()],
      isAvailable: !!v.isAvailable,
      isActive: !!v.isActive,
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
