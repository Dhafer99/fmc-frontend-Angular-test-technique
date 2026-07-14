import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, Input, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDrawer } from '@angular/material/sidenav';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AiApi } from '../../core/services/ai-api';
import { DraftOrderProposal } from '../../core/models/ai';
import { OrderApi } from '../../core/services/order-api';

type ConversationItem =
  | { kind: 'user'; message: string }
  | { kind: 'assistant'; proposal: DraftOrderProposal }
  | { kind: 'insight'; answer: string }
  | { kind: 'error'; message: string };

@Component({
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatChipsModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule,
    MatSnackBarModule],
  selector: 'app-ai-assistant-drawer',
  templateUrl: './ai-assistant-drawer.html',
  styleUrl: './ai-assistant-drawer.scss'
})
export class AiAssistantDrawer {
  private readonly aiApi = inject(AiApi);
  private readonly orderApi = inject(OrderApi);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  // Référence du mat-sidenav hôte (fourni par orders-page) pour pouvoir le fermer.
  @Input() drawer?: MatDrawer;

  readonly message = new FormControl('', { nonNullable: true });
  readonly conversation = signal<ConversationItem[]>([]);
  readonly loading = signal(false);
  readonly creating = signal(false);

  // Exemples cliquables (données de démo) pour guider la première demande.
  readonly suggestions = [
    'Quel est mon meilleur client ?',
    'Quels produits ont un stock faible ?',
    'Commande pour Amine Ben Salem : 3 claviers mécaniques et 2 souris sans fil',
    'Commande pour Claire Martin : 1 PC portable professionnel et 2 écrans 24 pouces',
    'Commande pour la société El Amal : 4 casques audio et 4 webcams Full HD',
    'Commande pour Youssef Gharbi : 2 SSD 1 To et 3 câbles HDMI'
  ];

  applySuggestion(suggestion: string): void {
    this.message.setValue(suggestion);
  }

  send(): void {
    const message = this.message.value.trim();
    if (!message || this.loading()) return;
    this.conversation.update(items => [...items, { kind: 'user', message }]);
    this.message.reset();
    this.loading.set(true);
    this.aiApi.ask(message).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: response => { this.conversation.update(items => [...items, response.intent === 'analyse' ? { kind: 'insight', answer: response.answer || 'Je n\'ai pas pu produire d\'analyse pour cette question.' } : { kind: 'assistant', proposal: response.proposal! }]); this.loading.set(false); },
      error: () => { this.conversation.update(items => [...items, { kind: 'error', message: 'L\'assistant est indisponible pour le moment.' }]); this.loading.set(false); }
    });
  }

  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); this.send(); }
  }

  canCreate(proposal: DraftOrderProposal): boolean { return proposal.clientId !== null && proposal.lines.length > 0; }

  createDraft(proposal: DraftOrderProposal): void {
    if (!this.canCreate(proposal) || this.creating()) return;
    this.creating.set(true);
    this.orderApi.create({
      clientId: proposal.clientId!,
      lines: proposal.lines.map(line => ({ productId: line.productId, quantite: line.quantite }))
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: order => {
        this.creating.set(false);
        this.snackBar.open('Commande créée en brouillon.', 'Fermer', { duration: 3000 });
        this.drawer?.close();
        this.router.navigate(['/orders', order.id]);
      },
      error: () => this.creating.set(false)
    });
  }
}
