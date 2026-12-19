import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MarkdownComponent } from 'ngx-markdown';
import { LoadingService } from '../services/loading';

@Component({
  selector: 'app-bot-ui',
  imports: [FormsModule, AsyncPipe, MarkdownComponent],
  templateUrl: './bot-ui.html',
  styleUrl: './bot-ui.css',
})
export class BotUi {
  query = '';
  private http = inject(HttpClient);
  public loadService = inject(LoadingService);
  response$?: Observable<string>;

  askAgent() {
    if (!this.query.trim()) return;
    const params = new HttpParams().set('query', this.query);
    this.response$ = this.http.get('http://localhost:9999/EBANK-BOT/chat', {
      params,
      responseType: 'text',
    });
  }
}
