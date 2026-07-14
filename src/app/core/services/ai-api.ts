import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DraftOrderProposal } from '../models/ai';

@Injectable({ providedIn: 'root' })
export class AiApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ai`;

  draftOrder(message: string): Observable<DraftOrderProposal> {
    return this.http.post<DraftOrderProposal>(`${this.url}/draft-order`, { message });
  }
}
