import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Loading {
  private loading = signal<boolean>(false);
  public isLoading = this.loading.asReadonly();

  public show() {
    this.loading.set(true);
  }

  public hide() {
    this.loading.set(false);
  }
}
