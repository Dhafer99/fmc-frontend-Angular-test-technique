import { DatePipe } from '@angular/common';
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
import { Client } from '../../core/models/client';
import { ClientApi } from '../../core/services/client-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink, MatButtonModule, MatCardModule, MatDialogModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule],
  templateUrl: './client-detail-page.html',
  styleUrl: './client-detail-page.scss'
})
export class ClientDetailPage {
  private readonly api = inject(ClientApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly client = signal<Client | null>(null);
  readonly loading = signal(true);
  private readonly clientId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() {
    this.api.get(this.clientId).pipe(
      finalize(() => this.loading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(client => this.client.set(client));
  }

  confirmDelete(): void {
    const client = this.client();
    if (!client) return;
    this.dialog.open(ConfirmDialog, {
      width: '400px',
      data: {
        title: 'Supprimer le client',
        message: `Voulez-vous vraiment supprimer ${client.prenomOuRaisonSociale} ${client.nom} ?`,
        confirmLabel: 'Supprimer'
      }
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.api.delete(client.id).subscribe({
        next: () => {
          this.snackBar.open('Client supprimé.', 'Fermer', { duration: 3000 });
          this.router.navigate(['/clients']);
        },
        error: () => {}
      });
    });
  }
}
