import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { Client } from '../../core/models/client';
import { OrderStatus, OrderSummary } from '../../core/models/order';
import { Product } from '../../core/models/product';
import { AuthService } from '../../core/services/auth-service';
import { ClientApi } from '../../core/services/client-api';
import { OrderApi } from '../../core/services/order-api';
import { ProductApi } from '../../core/services/product-api';

interface StatusMetric {
  label: string;
  count: number;
  percentage: number;
  className: string;
}

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, RouterLink, MatButtonModule, MatCardModule, MatIconModule],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss'
})
export class DashboardPage {
  private readonly clientApi = inject(ClientApi);
  private readonly productApi = inject(ProductApi);
  private readonly orderApi = inject(OrderApi);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly username = this.auth.getUsername() ?? 'Admin';
  readonly loading = signal(true);
  readonly clients = signal<Client[]>([]);
  readonly products = signal<Product[]>([]);
  readonly orders = signal<OrderSummary[]>([]);

  readonly validatedOrders = computed(() => this.orders().filter(order => order.statut === 'Validee'));
  readonly revenue = computed(() => this.validatedOrders().reduce((total, order) => total + order.totalTTC, 0));
  readonly draftCount = computed(() => this.orders().filter(order => order.statut === 'Brouillon').length);
  readonly lowStockProducts = computed(() => this.products().filter(product => product.quantiteStock < 10).sort((a, b) => a.quantiteStock - b.quantiteStock));
  readonly averageOrder = computed(() => this.validatedOrders().length ? this.revenue() / this.validatedOrders().length : 0);
  readonly stockHealth = computed(() => this.products().length
    ? Math.round(((this.products().length - this.lowStockProducts().length) / this.products().length) * 100)
    : 100);
  readonly recentOrders = computed(() => [...this.orders()]
    .sort((a, b) => new Date(b.dateCommande).getTime() - new Date(a.dateCommande).getTime())
    .slice(0, 5));
  readonly statusMetrics = computed<StatusMetric[]>(() => {
    const total = this.orders().length || 1;
    const definitions: Array<[OrderStatus, string, string]> = [
      ['Validee', 'Validées', 'validated'],
      ['Brouillon', 'Brouillons', 'draft'],
      ['Annulee', 'Annulées', 'cancelled']
    ];
    return definitions.map(([status, label, className]) => {
      const count = this.orders().filter(order => order.statut === status).length;
      return { label, count, className, percentage: Math.round((count / total) * 100) };
    });
  });

  constructor() {
    forkJoin({
      clients: this.clientApi.list(),
      products: this.productApi.list(),
      orders: this.orderApi.list()
    }).pipe(
      finalize(() => this.loading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(({ clients, products, orders }) => {
      this.clients.set(clients);
      this.products.set(products);
      this.orders.set(orders);
    });
  }

  statusLabel(status: OrderStatus): string {
    return status === 'Validee' ? 'Validée' : status === 'Annulee' ? 'Annulée' : 'Brouillon';
  }
}
