import { DatePipe } from '@angular/common';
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
import { Client } from '../../core/models/client';
import { ClientApi } from '../../core/services/client-api';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';

@Component({
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatDialogModule,
    MatFormFieldModule, MatIconModule, MatInputModule, MatProgressSpinnerModule, MatTableModule,
    MatSnackBarModule
  ],
  templateUrl: './clients-page.html',
  styleUrl: './clients-page.scss'
})
export class ClientsPage {
  private readonly api = inject(ClientApi);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);

  readonly search = new FormControl('', { nonNullable: true });
  readonly clients = signal<Client[]>([]);
  readonly loading = signal(true);
  readonly displayedColumns = ['nom', 'prenomOuRaisonSociale', 'email', 'telephone', 'dateCreation', 'actions'];

  constructor() {
    this.search.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(value => this.load(value));
    this.load();
  }

  private load(search?: string): void {
    this.loading.set(true);
    this.api.list(search?.trim() || undefined).pipe(
      finalize(() => this.loading.set(false)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(clients => this.clients.set(clients));
  }

  confirmDelete(client: Client): void {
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
          this.clients.update(clients => clients.filter(item => item.id !== client.id));
          this.snackBar.open('Client supprimé.', 'Fermer', { duration: 3000 });
        },
        error: () => {}
      });
    });
  }
}
