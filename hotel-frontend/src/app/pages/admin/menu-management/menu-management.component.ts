import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MenuService } from '../../../core/services/menu.service';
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
                <tr>
                  <td>
                    <strong>{{ item.name }}</strong><br>
                    <span style="font-size:0.8rem;color:var(--text-secondary)">{{ item.description | slice:0:60 }}</span>
                  </td>
                  <td>{{ item.category }}</td>
                  <td>&euro;{{ item.price }}</td>
                  <td>
                    @if (item.isVegetarian) { <span class="badge" style="background:#28a745;color:white;margin-right:2px;">VEG</span> }
                    @if (item.isVegan)      { <span class="badge" style="background:#2ecc71;color:white;">VEGAN</span> }
                  </td>
                  <td>
                    <span class="badge" [class]="item.isAvailable ? 'badge-confirmed' : 'badge-cancelled'">
                      {{ item.isAvailable ? 'Available' : 'Unavailable' }}
                    </span>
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
        <div class="modal-content" (click)="$event.stopPropagation()">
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
export class MenuManagementComponent implements OnInit {
  private service = inject(MenuService);
  private fb      = inject(FormBuilder);

  loading   = signal(true);
  items     = signal<MenuItem[]>([]);
  showModal = signal(false);
  editingId = signal('');
  saving    = signal(false);

  form = this.fb.group({
    name:         ['', Validators.required],
    category:     ['primo', Validators.required],
    price:        [12, Validators.required],
    description:  [''],
    isVegetarian: [false],
    isVegan:      [false],
  });

  ngOnInit() { this.load(); }

  load() {
    this.service.getAll().subscribe({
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
      this.form.patchValue({
        name: item.name, category: item.category, price: item.price,
        description: item.description, isVegetarian: item.isVegetarian, isVegan: item.isVegan,
      });
    } else {
      this.editingId.set('');
      this.form.reset({ category: 'primo', price: 12, isVegetarian: false, isVegan: false });
    }
    this.showModal.set(true);
  }

  closeModal() { this.showModal.set(false); }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const v   = this.form.value;
    const payload: Partial<MenuItem> = {
      name: v.name!, category: v.category as any, price: v.price!,
      description: v.description!, isVegetarian: !!v.isVegetarian, isVegan: !!v.isVegan,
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
