import { Component, OnInit, signal, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TitleCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { MenuService } from '../../../core/services/menu.service';
import { MenuItem } from '../../../shared/models/models';

@Component({
  selector: 'app-menu-management',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, TitleCasePipe],
  template: `
    <div class="mgmt-page">
      <div class="mgmt-header">
        <h2>🍴 {{ 'admin.nav.menu' | translate }}</h2>
        <button class="btn-add" (click)="openForm()">+ {{ 'admin.menu.add' | translate }}</button>
      </div>

      @if (showForm()) {
        <div class="modal-overlay" (click)="closeForm()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>{{ editingId() ? ('admin.menu.edit' | translate) : ('admin.menu.add' | translate) }}</h3>
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="form-grid">
                <div class="form-group">
                  <label>{{ 'form.name' | translate }} *</label>
                  <input formControlName="name" type="text" />
                </div>
                <div class="form-group">
                  <label>{{ 'admin.menu.category' | translate }} *</label>
                  <select formControlName="category">
                    <option value="antipasto">Antipasto</option>
                    <option value="primo">Primo</option>
                    <option value="secondo">Secondo</option>
                    <option value="dolce">Dolce</option>
                    <option value="bevanda">Bevanda</option>
                    <option value="vino">Vino</option>
                  </select>
                </div>
                <div class="form-group">
                  <label>{{ 'admin.room.price' | translate }} *</label>
                  <input formControlName="price" type="number" min="0" step="0.01" />
                </div>
                <div class="form-group">
                  <label>{{ 'admin.menu.available' | translate }}</label>
                  <select formControlName="isAvailable">
                    <option [value]="true">✅ Yes</option>
                    <option [value]="false">❌ No</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label>{{ 'admin.room.description' | translate }}</label>
                <textarea formControlName="description" rows="2"></textarea>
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
        @for (cat of categories; track cat) {
          @if (byCategory(cat).length) {
            <div class="category-section">
              <h4 class="cat-title">{{ cat | titlecase }}</h4>
              <div class="menu-grid">
                @for (item of byCategory(cat); track item._id) {
                  <div class="menu-card" [class.unavailable]="!item.isAvailable">
                    <div class="menu-card-body">
                      <span class="menu-name">{{ item.name }}</span>
                      <span class="menu-price">€{{ item.price }}</span>
                    </div>
                    @if (item.description) {
                      <p class="menu-desc">{{ item.description }}</p>
                    }
                    <div class="menu-actions">
                      <button class="btn-edit" (click)="editItem(item)">✏️</button>
                      <button class="btn-delete" (click)="deleteItem(item._id)">🗑️</button>
                    </div>
                  </div>
                }
              </div>
            </div>
          }
        }
        @if (!items().length) {
          <div class="empty">{{ 'admin.no_data' | translate }}</div>
        }
      }
    </div>
  `,
  styles: [`
    .mgmt-page h2 { color: #d4af37; font-family: 'Playfair Display', serif; margin: 0; }
    .mgmt-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
    .btn-add { padding: 0.6rem 1.5rem; background: #d4af37; color: #0f141e; border: none; border-radius: 6px; font-weight: 700; cursor: pointer; }
    .btn-add:hover { background: #c9a227; }
    .loading { color: #888; padding: 3rem; text-align: center; }
    .category-section { margin-bottom: 2rem; }
    .cat-title { color: #d4af37; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 0.75rem; }
    .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.75rem; }
    .menu-card { background: #131825; border: 1px solid rgba(212,175,55,0.1); border-radius: 10px; padding: 1rem; transition: border-color 0.2s; }
    .menu-card:hover { border-color: rgba(212,175,55,0.3); }
    .menu-card.unavailable { opacity: 0.5; }
    .menu-card-body { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.25rem; }
    .menu-name { color: #e0e0e0; font-weight: 600; font-size: 0.9rem; }
    .menu-price { color: #d4af37; font-weight: 700; font-size: 0.9rem; }
    .menu-desc { color: #888; font-size: 0.8rem; margin: 0 0 0.75rem; }
    .menu-actions { display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 0.5rem; }
    .btn-edit, .btn-delete { background: none; border: none; cursor: pointer; font-size: 0.9rem; opacity: 0.5; transition: opacity 0.2s; }
    .btn-edit:hover, .btn-delete:hover { opacity: 1; }
    .empty { text-align: center; padding: 3rem; color: #666; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 1rem; }
    .modal { background: #131825; border: 1px solid rgba(212,175,55,0.2); border-radius: 16px; padding: 2rem; width: 100%; max-width: 520px; max-height: 90vh; overflow-y: auto; }
    .modal h3 { color: #d4af37; margin: 0 0 1.5rem; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.4rem; margin-bottom: 1rem; }
    .form-group label { color: #aaa; font-size: 0.85rem; }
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
export class MenuManagementComponent implements OnInit {
  items = signal<MenuItem[]>([]);
  loading = signal(true);
  showForm = signal(false);
  saving = signal(false);
  editingId = signal<string | null>(null);

  categories = ['antipasto', 'primo', 'secondo', 'dolce', 'bevanda', 'vino'];

  form = inject(FormBuilder).group({
    name: ['', Validators.required],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    category: ['primo', Validators.required],
    isAvailable: [true],
  });

  constructor(private menuService: MenuService) {}

  ngOnInit() {
    this.loadItems();
  }

  loadItems() {
    this.loading.set(true);
    this.menuService.getAll().subscribe({
      next: (i) => { this.items.set(i); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  byCategory(cat: string): MenuItem[] {
    return this.items().filter(i => i.category === cat);
  }

  openForm() {
    this.editingId.set(null);
    this.form.reset({ category: 'primo', price: 0, isAvailable: true });
    this.showForm.set(true);
  }

  editItem(item: MenuItem) {
    this.editingId.set(item._id);
    this.form.patchValue({ ...item });
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    const val = this.form.value as any;

    const op = this.editingId()
      ? this.menuService.update(this.editingId()!, val)
      : this.menuService.create(val);

    op.subscribe({
      next: () => { this.saving.set(false); this.closeForm(); this.loadItems(); },
      error: () => this.saving.set(false),
    });
  }

  deleteItem(id: string) {
    if (!confirm('Delete this menu item?')) return;
    this.menuService.delete(id).subscribe({ next: () => this.loadItems() });
  }
}
