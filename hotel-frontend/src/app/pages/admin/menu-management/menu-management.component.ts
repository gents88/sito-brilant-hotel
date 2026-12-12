import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MenuService } from '../../../core/services/menu.service';
import { UploadService } from '../../../core/services/upload.service';
import { MenuItem } from '../../../shared/models/models';

@Component({
  selector: 'app-menu-management',
  standalone: true,
  imports: [TranslateModule, ReactiveFormsModule, SlicePipe],
  template: `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;">
      <h2>{{ 'admin.tabs.menu' | translate }}</h2>
      <button class="btn btn-primary" (click)="openModal()">
        <i class="fas fa-plus"></i> {{ 'admin.menuMgmt.addItem' | translate }}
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
              <th>Item</th>
              <th>Category</th>
              <th>Price</th>
              <th>Tags</th>
              <th>{{ 'admin.booking.status' | translate }}</th>
              <th>{{ 'admin.booking.actions' | translate }}</th>
            </tr></thead>
            <tbody>
              @for (item of items(); track item._id) {
                <tr [style.opacity]="item.isAvailable ? '1' : '0.55'">
                  <td>
                    <div style="display:flex;align-items:center;gap:0.5rem;">
                      @if (item.image) {
                        <img [src]="item.image" alt="" width="40" height="40" loading="lazy" style="width:40px;height:40px;object-fit:cover;border-radius:4px;">
                      }
                      <div>
                        <strong>{{ item.name }}</strong><br>
                        <span style="font-size:0.8rem;color:var(--text-secondary)">{{ item.description | slice:0:60 }}</span>
                      </div>
                    </div>
                  </td>
                  <td>{{ item.category }}</td>
                  <td>&euro;{{ item.price }}</td>
                  <td>
                    @if (item.isVegetarian) { <span class="badge" style="background:#28a745;color:white;margin-right:2px;">VEG</span> }
                    @if (item.isVegan)      { <span class="badge" style="background:#2ecc71;color:white;">VEGAN</span> }
                  </td>
                  <td>
                    <button class="btn btn-sm" [class]="item.isAvailable ? 'btn-success' : 'btn-outline'"
                            (click)="toggleAvailability(item)" title="Toggle availability">
                      {{ item.isAvailable ? 'Available' : 'Hidden' }}
                    </button>
                  </td>
                  <td>
                    <div style="display:flex;gap:0.3rem;">
                      <button class="btn btn-sm btn-outline" (click)="openModal(item)">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-danger" (click)="deleteItem(item._id)">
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
        <div class="modal-content" (click)="$event.stopPropagation()" style="max-width:560px;">
          <div class="modal-header">
            <h3>{{ editingId() ? 'Edit Item' : 'Add Item' }}</h3>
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
                <label class="form-label">Category *</label>
                <select formControlName="category" class="form-control">
                  <option value="antipasto">Antipasto</option>
                  <option value="primo">Primo</option>
                  <option value="secondo">Secondo</option>
                  <option value="dolce">Dolce</option>
                  <option value="bevande">Bevande</option>
                  <option value="vino">Vino</option>
                </select>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Price *</label>
                <input formControlName="price" class="form-control" type="number" min="0" step="0.5">
              </div>
              <div class="form-group" style="justify-content:flex-end;padding-top:1.5rem;gap:1rem;display:flex;">
                <label style="display:flex;align-items:center;gap:0.4rem;cursor:pointer;">
                  <input formControlName="isVegetarian" type="checkbox"> Vegetarian
                </label>
                <label style="display:flex;align-items:center;gap:0.4rem;cursor:pointer;">
                  <input formControlName="isVegan" type="checkbox"> Vegan
                </label>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Description</label>
              <textarea formControlName="description" class="form-control" rows="2"></textarea>
            </div>

            <!-- Image section -->
            <div class="form-group">
              <label class="form-label">Image</label>
              @if (currentImage()) {
                <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.5rem;">
                  <img [src]="currentImage()" alt="Menu item" width="64" height="48" style="width:64px;height:48px;object-fit:cover;border-radius:4px;border:1px solid var(--border);">
                  <button type="button" class="btn btn-sm btn-outline" (click)="currentImage.set('')">Remove</button>
                </div>
              }
              <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
                <label class="btn btn-outline btn-sm" style="cursor:pointer;margin:0;">
                  <i class="fas fa-upload"></i> Upload
                  <input type="file" accept="image/*" style="display:none;" (change)="onFileSelect($event)">
                </label>
                @if (uploading()) {
                  <span style="font-size:0.8rem;"><i class="fas fa-spinner fa-spin"></i> Uploading…</span>
                }
                <span style="font-size:0.8rem;color:var(--text-secondary);">or</span>
                <input formControlName="imageUrl" class="form-control" type="text" placeholder="Paste image URL…" style="flex:1;min-width:160px;">
                <button type="button" class="btn btn-sm btn-outline" (click)="setImageUrl()" [disabled]="!form.value.imageUrl">Set URL</button>
              </div>
            </div>

            <label style="display:flex;align-items:center;gap:0.4rem;cursor:pointer;">
              <input formControlName="isAvailable" type="checkbox"> Available on menu
            </label>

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
export class MenuManagementComponent implements OnInit {
  private service       = inject(MenuService);
  private uploadService = inject(UploadService);
  private fb            = inject(FormBuilder);

  loading      = signal(true);
  items        = signal<MenuItem[]>([]);
  showModal    = signal(false);
  editingId    = signal('');
  saving       = signal(false);
  uploading    = signal(false);
  currentImage = signal('');

  form = this.fb.group({
    name:         ['', Validators.required],
    category:     ['primo', Validators.required],
    price:        [12, Validators.required],
    description:  [''],
    isVegetarian: [false],
    isVegan:      [false],
    isAvailable:  [true],
    imageUrl:     [''],
  });

  ngOnInit() { this.load(); }

  load() {
    this.service.getAllAdmin().subscribe({
      next: (data: any) => {
        this.items.set(Array.isArray(data) ? data : (data?.data ?? []));
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  openModal(item?: MenuItem) {
    if (item) {
      this.editingId.set(item._id);
      this.currentImage.set(item.image ?? '');
      this.form.patchValue({
        name: item.name, category: item.category, price: item.price,
        description: item.description, isVegetarian: item.isVegetarian, isVegan: item.isVegan,
        isAvailable: item.isAvailable, imageUrl: '',
      });
    } else {
      this.editingId.set('');
      this.currentImage.set('');
      this.form.reset({ category: 'primo', price: 12, isVegetarian: false, isVegan: false, isAvailable: true });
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
      next: (res) => { this.currentImage.set(res.url); this.uploading.set(false); input.value = ''; },
      error: () => this.uploading.set(false),
    });
  }

  setImageUrl() {
    const url = this.form.value.imageUrl?.trim();
    if (url) { this.currentImage.set(url); this.form.patchValue({ imageUrl: '' }); }
  }

  toggleAvailability(item: MenuItem) {
    this.service.update(item._id, { isAvailable: !item.isAvailable }).subscribe(() => {
      this.items.update(list => list.map(x => x._id === item._id ? { ...x, isAvailable: !item.isAvailable } : x));
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v = this.form.value;
    const payload: Partial<MenuItem> = {
      name: v.name!, category: v.category as any, price: v.price!,
      description: v.description!, isVegetarian: !!v.isVegetarian, isVegan: !!v.isVegan,
      isAvailable: !!v.isAvailable,
      ...(this.currentImage() ? { image: this.currentImage() } : {}),
    };
    const obs = this.editingId()
      ? this.service.update(this.editingId(), payload)
      : this.service.create(payload);
    obs.subscribe({
      next: () => { this.saving.set(false); this.closeModal(); this.load(); },
      error: () => this.saving.set(false),
    });
  }

  deleteItem(id: string) {
    if (!confirm('Delete this item?')) return;
    this.service.delete(id).subscribe(() => this.load());
  }
}
