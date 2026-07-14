import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, finalize } from 'rxjs';
import { Product } from '../../core/models/product';
import { ProductApi } from '../../core/services/product-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule,
    MatDialogModule, MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule,
    MatTableModule, MatSnackBarModule],
  templateUrl: './products-page.html',
  styleUrl: './products-page.scss'
})
export class ProductsPage {
  private readonly api = inject(ProductApi);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly search = new FormControl('', { nonNullable: true });
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);
  readonly displayedColumns = ['reference', 'nom', 'prixUnitaireHT', 'quantiteStock', 'dateCreation', 'actions'];

  constructor() {
    this.search.valueChanges.pipe(
      debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef)
    ).subscribe(value => this.load(value));
    this.load();
  }

  private load(search?: string): void {
    this.loading.set(true);
    this.api.list(search?.trim() || undefined).pipe(
      finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)
    ).subscribe(products => this.products.set(products));
  }

  confirmDelete(product: Product): void {
    this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Supprimer le produit',
        message: `Voulez-vous vraiment supprimer ${product.reference} — ${product.nom} ?`,
        confirmLabel: 'Supprimer'
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.api.delete(product.id).subscribe({
        next: () => {
          this.products.update(products => products.filter(item => item.id !== product.id));
          this.snackBar.open('Produit supprimé.', 'Fermer', { duration: 3000 });
        },
        error: () => {}
      });
    });
  }
}
