import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { finalize } from 'rxjs';
import { Tax, TaxPayload, TaxType } from '../../core/models/tax';
import { TaxApi } from '../../core/services/tax-api';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatIconModule,
    MatInputModule, MatSelectModule, MatSnackBarModule],
  templateUrl: './taxes-page.html', styleUrl: './taxes-page.scss'
})
export class TaxesPage {
  private readonly api = inject(TaxApi);
  private readonly fb = inject(FormBuilder);
  private readonly snack = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  readonly taxes = signal<Tax[]>([]);
  readonly editingId = signal<number | null>(null);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    type: this.fb.nonNullable.control<TaxType>('Percentage'),
    value: [19, [Validators.required, Validators.min(0.01)]],
    status: this.fb.nonNullable.control<'Active' | 'Inactive'>('Active')
  });

  constructor() { this.refresh(); }
  refresh(): void { this.api.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe(taxes => this.taxes.set(taxes)); }
  edit(tax: Tax): void { this.editingId.set(tax.id); this.form.setValue({ name: tax.name, type: tax.type, value: tax.value, status: tax.status }); }
  cancel(): void { this.editingId.set(null); this.form.reset({ name: '', type: 'Percentage', value: 19, status: 'Active' }); }
  invalidPercentage(): boolean { return this.form.controls.type.value === 'Percentage' && this.form.controls.value.value > 100; }
  submit(): void {
    if (this.form.invalid || this.invalidPercentage()) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const payload = this.form.getRawValue() as TaxPayload;
    const request$ = this.editingId() === null ? this.api.create(payload) : this.api.update(this.editingId()!, payload);

    request$.pipe(finalize(() => this.saving.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe(() => { this.cancel(); this.refresh(); this.snack.open('Taxe enregistrée.', 'Fermer', { duration: 2500 }); });
  }
  remove(tax: Tax): void { if (confirm(`Supprimer la taxe « ${tax.name} » ?`)) this.api.delete(tax.id).subscribe(() => this.refresh()); }
}
