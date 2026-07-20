import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormArray, FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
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
import { DiscountType, OrderLineDiscount } from '../../core/models/order';
import { Product } from '../../core/models/product';
import { Tax } from '../../core/models/tax';
import { ClientApi } from '../../core/services/client-api';
import { OrderApi } from '../../core/services/order-api';
import { ProductApi } from '../../core/services/product-api';
import { TaxApi } from '../../core/services/tax-api';

const positiveInteger: ValidatorFn = control => {
  const value = Number(control.value);
  return Number.isInteger(value) && value > 0 ? null : { positiveInteger: true };
};

const duplicateProducts: ValidatorFn = control => {
  const ids = (control.value as { productId: number }[]).map(line => line.productId).filter(Boolean);
  return new Set(ids).size === ids.length ? null : { duplicateProducts: true };
};

const validDiscount: ValidatorFn = control => {
  const type = control.get('type')?.value as DiscountType;
  const value = Number(control.get('value')?.value);
  if (!['Percentage', 'FixedAmount'].includes(type) || !Number.isFinite(value) || value <= 0) return { invalidDiscount: true };
  return type === 'Percentage' && value > 100 ? { invalidDiscount: true } : null;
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
  private readonly taxApi = inject(TaxApi);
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
  readonly taxes = signal<Tax[]>([]);
  readonly form = this.fb.nonNullable.group({
    clientId: [0, [Validators.required, Validators.min(1)]],
    lines: this.fb.array<any>([], duplicateProducts)
  });
  get lines(): FormArray { return this.form.controls.lines; }

  constructor() {
    forkJoin({ clients: this.clientApi.list(), products: this.productApi.list(), taxes: this.taxApi.list() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ clients, products, taxes }) => {
        this.clients.set(clients);
        this.products.set(products);
        this.taxes.set(taxes.filter(tax => this.isValidTax(tax)));
        if (this.orderId !== null) this.loadOrder(); else { this.addLine(); this.loading.set(false); }
      });
  }

  private loadOrder(): void {
    this.orderApi.get(this.orderId!).pipe(finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe(order => {
      if (order.statut !== 'Brouillon') { this.router.navigate(['/orders', order.id]); return; }
      this.form.controls.clientId.setValue(order.clientId);
      order.lines.forEach(line => this.addLine(line.productId, line.quantite, line.taxes.map(tax => tax.taxId), line.discounts));
    });
  }

  addLine(productId = 0, quantite = 1, taxIds?: number[], discounts: OrderLineDiscount[] = []): void {
    const defaultTax = this.taxes().find(tax => tax.type === 'Percentage' && tax.value === 19);
    const discountControls = this.fb.array<any>([]);
    discounts.forEach(discount => discountControls.push(this.createDiscount(discount.type, discount.value)));
    this.lines.push(this.fb.nonNullable.group({
      productId: [productId, [Validators.required, Validators.min(1)]],
      quantite: [quantite, [Validators.required, positiveInteger]],
      taxIds: this.fb.nonNullable.control<number[]>(taxIds ?? (defaultTax ? [defaultTax.id] : [])),
      discounts: discountControls
    }));
    this.lines.updateValueAndValidity();
  }

  private createDiscount(type: DiscountType = 'Percentage', value = 0): any {
    return this.fb.nonNullable.group({ type: [type, Validators.required], value: [value, Validators.required] }, { validators: validDiscount });
  }

  discountsFor(line: AbstractControl): FormArray { return line.get('discounts') as FormArray; }
  addDiscount(lineIndex: number): void { this.discountsFor(this.lines.at(lineIndex)).push(this.createDiscount()); }
  removeDiscount(lineIndex: number, discountIndex: number): void { this.discountsFor(this.lines.at(lineIndex)).removeAt(discountIndex); }
  removeLine(index: number): void { if (this.lines.length > 1) { this.lines.removeAt(index); this.lines.updateValueAndValidity(); } }
  productFor(control: AbstractControl): Product | undefined { return this.products().find(product => product.id === Number(control.get('productId')?.value)); }
  lineSubtotal(control: AbstractControl): number { return (Number(control.get('quantite')?.value) || 0) * (this.productFor(control)?.prixUnitaireHT || 0); }

  lineNet(control: AbstractControl): number {
    let remaining = this.lineSubtotal(control);
    for (const discount of this.discountsFor(control).getRawValue() as { type: DiscountType; value: number }[]) {
      const value = Number(discount.value) || 0;
      remaining -= discount.type === 'Percentage' ? remaining * value / 100 : value;
    }
    return Math.max(0, remaining);
  }

  lineHasInvalidDiscounts(control: AbstractControl): boolean {
    let remaining = this.lineSubtotal(control);
    for (const discountControl of this.discountsFor(control).controls) {
      if (discountControl.invalid) return true;
      const { type, value } = discountControl.value as { type: DiscountType; value: number };
      const amount = type === 'Percentage' ? remaining * Number(value) / 100 : Number(value);
      if (amount > remaining) return true;
      remaining -= amount;
    }
    return false;
  }

  lineTax(control: AbstractControl): number {
    const net = this.lineNet(control);
    return ((control.get('taxIds')?.value as number[]) ?? []).reduce((sum, id) => {
      const tax = this.taxes().find(item => item.id === id);
      return sum + (tax ? tax.type === 'Percentage' ? net * tax.value / 100 : tax.value : 0);
    }, 0);
  }

  lineTtc(control: AbstractControl): number { return this.lineNet(control) + this.lineTax(control); }
  totalHT(): number { return this.lines.controls.reduce((total, line) => total + this.lineNet(line), 0); }
  totalTax(): number { return this.lines.controls.reduce((total, line) => total + this.lineTax(line), 0); }
  totalTTC(): number { return this.totalHT() + this.totalTax(); }
  hasInvalidDiscounts(): boolean { return this.lines.controls.some(line => this.lineHasInvalidDiscounts(line)); }

  submit(): void {
    if (this.form.invalid || this.lines.length === 0 || this.hasInvalidDiscounts()) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const payload = {
      clientId: this.form.controls.clientId.value,
      lines: this.lines.controls.map(line => ({
        productId: Number(line.get('productId')!.value),
        quantite: Number(line.get('quantite')!.value),
        taxIds: (line.get('taxIds')!.value as number[]) ?? [],
        discounts: this.discountsFor(line).getRawValue()
      }))
    };
    const request$ = this.isEdit ? this.orderApi.update(this.orderId!, payload) : this.orderApi.create(payload);
    request$.pipe(finalize(() => this.saving.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: order => {
        this.snackBar.open(this.isEdit ? 'Commande modifiée.' : 'Commande créée.', 'Fermer', { duration: 3000 });
        this.router.navigate(['/orders', order.id]);
      },
      error: () => {}
    });
  }

  private isValidTax(tax: Tax): boolean {
    return tax.status === 'Active' && tax.value > 0 &&
      (tax.type === 'FixedAmount' || tax.type === 'Percentage' && tax.value <= 100);
  }
}
