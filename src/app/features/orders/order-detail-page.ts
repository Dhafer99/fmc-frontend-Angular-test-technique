import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { Order, OrderStatus } from '../../core/models/order';
import { OrderApi } from '../../core/services/order-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatCardModule, MatChipsModule, MatDialogModule,
    MatIconModule, MatProgressSpinnerModule, MatSnackBarModule, MatTableModule],
  templateUrl: './order-detail-page.html', styleUrl: './order-detail-page.scss'
})
export class OrderDetailPage {
  private readonly api = inject(OrderApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  readonly order = signal<Order | null>(null);
  readonly loading = signal(true);
  readonly displayedColumns = ['produit', 'quantite', 'prixUnitaire', 'remises', 'taxes', 'totalLigne'];
  private readonly orderId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() { this.refresh(); }
  refresh(): void { this.loading.set(true); this.api.get(this.orderId).pipe(finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)).subscribe(order => this.order.set(order)); }
  statusClass(status: OrderStatus): string { return status.toLowerCase(); }

  confirmDelete(): void {
    const order = this.order(); if (!order) return;
    this.dialog.open(ConfirmDialog, { width: '400px', data: { title: 'Supprimer la commande', message: `Voulez-vous vraiment supprimer ${order.numero} ?`, confirmLabel: 'Supprimer' } }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return; this.api.delete(order.id).subscribe({ next: () => { this.snackBar.open('Commande supprimée.', 'Fermer', { duration: 3000 }); this.router.navigate(['/orders']); }, error: () => {} });
    });
  }
  confirmValidate(): void {
    const order = this.order(); if (!order) return;
    this.dialog.open(ConfirmDialog, { width: '460px', data: { title: 'Valider la commande', message: 'Cette action est irréversible et décrémentera le stock réel des produits. Continuer ?', confirmLabel: 'Valider' } }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return; this.api.validate(order.id).subscribe({ next: updated => { this.order.set(updated); this.snackBar.open('Commande validée.', 'Fermer', { duration: 3000 }); }, error: () => {} });
    });
  }
  confirmCancel(): void {
    const order = this.order(); if (!order) return;
    this.dialog.open(ConfirmDialog, { width: '460px', data: { title: 'Annuler la commande', message: 'L’annulation de cette commande validée restaurera le stock des produits. Continuer ?', confirmLabel: 'Annuler la commande' } }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return; this.api.cancel(order.id).subscribe({ next: updated => { this.order.set(updated); this.snackBar.open('Commande annulée.', 'Fermer', { duration: 3000 }); }, error: () => {} });
    });
  }
}
