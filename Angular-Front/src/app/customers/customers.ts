import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { catchError, map, Observable, of } from 'rxjs';
import { RequestStatus } from '../model/account.model';
import { Customer, CustomerListState } from '../model/customer.model';
import { LoadingService } from '../services/loading';

@Component({
  selector: 'app-customers',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './customers.html',
  styleUrl: './customers.css',
})
export class Customers {
  private http = inject(HttpClient);
  public loadService = inject(LoadingService);
  protected readonly RequestStatus = RequestStatus;

  customers$: Observable<CustomerListState> = this.http
    .get<Customer[]>('http://localhost:9999/CUSTOMER-SERVICE/api/customers')
    .pipe(
      map(
        (customers): CustomerListState => ({
          status: RequestStatus.SUCCESS,
          customers,
        }),
      ),
      catchError((err) =>
        of<CustomerListState>({
          status: RequestStatus.ERROR,
          errorMessage: err?.message || 'Failed to load customers from E-Bank Gateway.',
        }),
      ),
    );

  initials(name?: string): string {
    if (!name?.trim()) return '?';
    const parts = name.trim().split(/\s+/);
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }
}
