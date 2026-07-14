import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Client } from '../../core/models/client';
import { OrderStatus, OrderSummary } from '../../core/models/order';
import { ClientApi } from '../../core/services/client-api';
import { OrderApi } from '../../core/services/order-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { AiAssistantDrawer } from './ai-assistant-drawer';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule,
    MatChipsModule, MatDialogModule, MatFormFieldModule, MatIconModule, MatProgressSpinnerModule,
    MatSelectModule, MatSidenavModule, MatSnackBarModule, MatTableModule, AiAssistantDrawer],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.scss'
})
export class OrdersPage {
  private readonly orderApi = inject(OrderApi);
  private readonly clientApi = inject(ClientApi);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly clients = signal<Client[]>([]);
  readonly orders = signal<OrderSummary[]>([]);
  readonly loading = signal(true);
  readonly clientFilter = new FormControl<number | null>(null);
  readonly statusFilter = new FormControl<OrderStatus | ''>('', { nonNullable: true });
  readonly displayedColumns = ['numero', 'client', 'dateCommande', 'statut', 'totalTTC', 'actions'];

  constructor() {
    forkJoin({ clients: this.clientApi.list(), orders: this.orderApi.list() }).pipe(
      finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)
    ).subscribe(result => { this.clients.set(result.clients); this.orders.set(result.orders); });
    this.clientFilter.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.statusFilter.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
  }

  private load(): void {
    this.loading.set(true);
    const status = this.statusFilter.value || undefined;
    this.orderApi.list(this.clientFilter.value ?? undefined, status).pipe(
      finalize(() => this.loading.set(false)), takeUntilDestroyed(this.destroyRef)
    ).subscribe(orders => this.orders.set(orders));
  }

  statusClass(status: OrderStatus): string { return status.toLowerCase(); }

  confirmDelete(order: OrderSummary): void {
    this.dialog.open(ConfirmDialog, {
      width: '400px', data: { title: 'Supprimer la commande',
        message: `Voulez-vous vraiment supprimer ${order.numero} ?`, confirmLabel: 'Supprimer' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.orderApi.delete(order.id).subscribe({
        next: () => { this.orders.update(items => items.filter(item => item.id !== order.id)); this.snackBar.open('Commande supprimée.', 'Fermer', { duration: 3000 }); },
        error: () => {}
      });
    });
  }

  confirmValidate(order: OrderSummary): void {
    this.dialog.open(ConfirmDialog, {
      width: '440px', data: { title: 'Valider la commande',
        message: 'La validation est irréversible et décrémentera le stock réel des produits. Continuer ?', confirmLabel: 'Valider' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.orderApi.validate(order.id).subscribe({
        next: updated => { this.orders.update(items => items.map(item => item.id === updated.id ? { ...item, statut: updated.statut, totalHT: updated.totalHT, totalTTC: updated.totalTTC } : item)); this.snackBar.open('Commande validée.', 'Fermer', { duration: 3000 }); },
        error: () => {}
      });
    });
  }

  confirmCancel(order: OrderSummary): void {
    this.dialog.open(ConfirmDialog, {
      width: '440px', data: { title: 'Annuler la commande',
        message: 'L’annulation restaurera le stock si la commande est validée. Continuer ?', confirmLabel: 'Annuler la commande' }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.orderApi.cancel(order.id).subscribe({
        next: updated => { this.orders.update(items => items.map(item => item.id === updated.id ? { ...item, statut: updated.statut } : item)); this.snackBar.open('Commande annulée.', 'Fermer', { duration: 3000 }); },
        error: () => {}
      });
    });
  }
}
