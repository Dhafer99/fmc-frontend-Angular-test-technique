import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreateOrder, Order, OrderStatus, OrderSummary, UpdateOrder } from '../models/order';

@Injectable({ providedIn: 'root' })
export class OrderApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/orders`;

  list(clientId?: number, statut?: OrderStatus): Observable<OrderSummary[]> {
    let params = new HttpParams();
    if (clientId !== undefined) params = params.set('clientId', clientId);
    if (statut !== undefined) params = params.set('statut', statut);
    return this.http.get<OrderSummary[]>(this.url, { params });
  }
  get(id: number): Observable<Order> { return this.http.get<Order>(`${this.url}/${id}`); }
  create(payload: CreateOrder): Observable<Order> { return this.http.post<Order>(this.url, payload); }
  update(id: number, payload: UpdateOrder): Observable<Order> { return this.http.put<Order>(`${this.url}/${id}`, payload); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
  validate(id: number): Observable<Order> { return this.http.post<Order>(`${this.url}/${id}/validate`, {}); }
  cancel(id: number): Observable<Order> { return this.http.post<Order>(`${this.url}/${id}/cancel`, {}); }
}
