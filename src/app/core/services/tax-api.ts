import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Tax, TaxPayload } from '../models/tax';

@Injectable({ providedIn: 'root' })
export class TaxApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/taxes`;

  list(): Observable<Tax[]> { return this.http.get<Tax[]>(this.url); }
  create(payload: TaxPayload): Observable<Tax> { return this.http.post<Tax>(this.url, payload); }
  update(id: number, payload: TaxPayload): Observable<Tax> { return this.http.put<Tax>(`${this.url}/${id}`, payload); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
