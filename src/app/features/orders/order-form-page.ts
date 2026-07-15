import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormArray, FormBuilder, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Client } from '../../core/models/client';
import { Order } from '../../core/models/order';
import { Product } from '../../core/models/product';
import { ClientApi } from '../../core/services/client-api';
import { OrderApi } from '../../core/services/order-api';
import { ProductApi } from '../../core/services/product-api';

const positiveInteger: ValidatorFn = control => {
  const value = Number(control.value);
  return Number.isInteger(value) && value > 0 ? null : { positiveInteger: true };
};

const duplicateProducts: ValidatorFn = control => {
  const ids = (control.value as { productId: number }[]).map(line => line.productId).filter(Boolean);
  return new Set(ids).size === ids.length ? null : { duplicateProducts: true };
};

@Component({
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSelectModule, MatSnackBarModule],
  templateUrl: './order-form-page.html', styleUrl: './order-form-page.scss'
})
export class OrderFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly clientApi = inject(ClientApi);
  private readonly productApi = inject(ProductApi);
  private readonly orderApi = inject(OrderApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly orderId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEdit = this.orderId !== null;
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly clients = signal<Client[]>([]);
  readonly products = signal<Product[]>([]);
  readonly form = this.fb.nonNullable.group({ clientId: [0, [Validators.required, Validators.min(1)]], lines: this.fb.array([], duplicateProducts) });
  get lines(): FormArray { return this.form.controls.lines; }

  constructor() {
    forkJoin({ clients: this.clientApi.list(), products: this.productApi.list() }).pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ clients, products }) => {
      this.clients.set(clients); this.products.set(products);
      if (this.orderId !== null) this.loadOrder(); else { this.addLine(); this.loading.set(false); }
    });
  }

  private loadOrder(): void {
    this.orderApi.get(this.orderId!).pipe(finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe(order => {
      if (order.statut !== 'Brouillon') { this.router.navigate(['/orders', order.id]); return; }
      this.form.controls.clientId.setValue(order.clientId);
      order.lines.forEach(line => this.addLine(line.productId, line.quantite));
    });
  }

  addLine(productId = 0, quantite = 1): void {
    this.lines.push(this.fb.nonNullable.group({ productId: [productId, [Validators.required, Validators.min(1)]], quantite: [quantite, [Validators.required, positiveInteger]] }));
    this.lines.updateValueAndValidity();
  }

  removeLine(index: number): void { if (this.lines.length > 1) { this.lines.removeAt(index); this.lines.updateValueAndValidity(); } }
  productFor(control: AbstractControl): Product | undefined { return this.products().find(product => product.id === Number(control.get('productId')?.value)); }
  lineTotal(control: AbstractControl): number { const product = this.productFor(control); return (Number(control.get('quantite')?.value) || 0) * (product?.prixUnitaireHT || 0); }
  totalHT(): number { return this.lines.controls.reduce((total, line) => total + this.lineTotal(line), 0); }
  totalTTC(): number { return this.totalHT() * 1.19; }
  availableForLine(control: AbstractControl): number | undefined { return this.productFor(control)?.quantiteStock; }

  submit(): void {
    if (this.form.invalid || this.lines.length === 0) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const payload = { clientId: this.form.controls.clientId.value, lines: this.lines.getRawValue().map(line => ({ productId: line.productId, quantite: line.quantite })) };
    const request$ = this.isEdit ? this.orderApi.update(this.orderId!, payload) : this.orderApi.create(payload);
    request$.pipe(finalize(() => this.saving.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: order => {
        this.snackBar.open(this.isEdit ? 'Commande modifiée.' : 'Commande créée.', 'Fermer', { duration: 3000 });
        this.router.navigate(['/orders', order.id]);
      },
      error: () => {}
    });
  }
}
