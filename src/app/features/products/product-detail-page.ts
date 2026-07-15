import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Product } from '../../core/models/product';
import { ProductApi } from '../../core/services/product-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatCardModule, MatDialogModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './product-detail-page.html',
  styleUrl: './product-detail-page.scss'
})
export class ProductDetailPage {
  private readonly api = inject(ProductApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  private readonly productId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() {
    this.api.get(this.productId).pipe(
      finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)
    ).subscribe(product => this.product.set(product));
  }

  confirmDelete(): void {
    const product = this.product();
    if (!product) return;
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
          this.snackBar.open('Produit supprimé.', 'Fermer', { duration: 3000 });
          this.router.navigate(['/products']);
        },
        error: () => {}
      });
    });
  }
}
