import { Component, inject } from '@angular/core';
import { AsyncPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of } from 'rxjs';
import { Account, AccountListState, RequestStatus } from '../model/account.model';
import { LoadingService } from '../services/loading';

@Component({
  selector: 'app-accounts',
  imports: [AsyncPipe, CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './accounts.html',
  styleUrl: './accounts.css',
})
export class Accounts {
  private http = inject(HttpClient);
  public loadService = inject(LoadingService);
  protected readonly RequestStatus = RequestStatus;

  accounts$: Observable<AccountListState> = this.http
    .get<Account[]>('http://localhost:9999/EBANK-SERVICE/api/accounts')
    .pipe(
      map((accounts): AccountListState => ({
        status: RequestStatus.SUCCESS,
        accounts,
      })),
      catchError((err) =>
        of<AccountListState>({
          status: RequestStatus.ERROR,
          errorMessage: err?.message || 'Failed to load bank accounts from E-Bank Gateway.',
        }),
      ),
    );

  totalBalance(accounts: Account[]): number {
    return accounts.reduce((sum, acc) => sum + (acc.balance ?? 0), 0);
  }

  savingCount(accounts: Account[]): number {
    return accounts.filter((acc) => acc.type === 'SAVING-ACCOUNT').length;
  }

  distinctCustomers(accounts: Account[]): number {
    return new Set(accounts.map((acc) => acc.customerId).filter((id) => id != null)).size;
  }
}
