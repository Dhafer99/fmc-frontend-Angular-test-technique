import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProductApi } from '../../core/services/product-api';

const greaterThanZero: ValidatorFn = control => Number(control.value) > 0 ? null : { greaterThanZero: true };

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule,
    MatIconModule, MatInputModule, MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './product-form-page.html',
  styleUrl: './product-form-page.scss'
})
export class ProductFormPage {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ProductApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly productId = Number(this.route.snapshot.paramMap.get('id')) || null;
  readonly isEdit = this.productId !== null;
  readonly loading = signal(this.isEdit);
  readonly saving = signal(false);
  readonly form = this.fb.nonNullable.group({
    reference: ['', [Validators.required, Validators.maxLength(50)]],
    nom: ['', [Validators.required, Validators.maxLength(200)]],
    description: ['', [Validators.maxLength(1000)]],
    prixUnitaireHT: [0, [greaterThanZero]],
    quantiteStock: [0, [Validators.min(0)]]
  });

  constructor() {
    if (this.productId !== null) {
      this.api.get(this.productId).pipe(
        finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)
      ).subscribe(product => this.form.patchValue({ ...product, description: product.description ?? '' }));
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const request$ = this.isEdit
      ? this.api.update(this.productId!, this.form.getRawValue())
      : this.api.create(this.form.getRawValue());
    request$.pipe(
      finalize(() => this.saving.set(false)), takeUntilDestroyed(this.destroyRef)
    ).subscribe(product => {
      this.snackBar.open(this.isEdit ? 'Produit modifié.' : 'Produit créé.', 'Fermer', { duration: 3000 });
      this.router.navigate(['/products', product.id]);
    });
  }
}
