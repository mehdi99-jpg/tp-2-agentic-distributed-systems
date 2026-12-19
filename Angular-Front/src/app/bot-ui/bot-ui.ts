import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  HttpClient,
  HttpDownloadProgressEvent,
  HttpEventType,
  HttpParams,
} from '@angular/common/http';
import { catchError, map, Observable, of } from 'rxjs';
import { MarkdownComponent } from 'ngx-markdown';
import { LoadingService } from '../services/loading';

export interface BotStreamEvent {
  type: 'Sent' | 'Response' | 'Error' | 'Other';
  content?: string;
  data?: unknown;
}

@Component({
  selector: 'app-bot-ui',
  imports: [FormsModule, AsyncPipe, MarkdownComponent],
  templateUrl: './bot-ui.html',
  styleUrl: './bot-ui.css',
})
export class BotUi {
  query = '';
  lastPrompt = '';
  private http = inject(HttpClient);
  public loadService = inject(LoadingService);
  response$?: Observable<BotStreamEvent>;

  readonly suggestions: string[] = [
    'List all bank accounts and their balances',
    'Show all registered customers',
    'Give me all details for customer with ID 1',
  ];

  useSuggestion(prompt: string) {
    this.query = prompt;
    this.askAgentStream();
  }

  askAgent() {
    if (!this.query.trim()) return;
    this.lastPrompt = this.query.trim();
    const params = new HttpParams().set('query', this.lastPrompt);
    this.response$ = this.http
      .get('http://localhost:9999/EBANK-BOT/chat', {
        params,
        responseType: 'text',
      })
      .pipe(
        map((content): BotStreamEvent => ({ type: 'Response', content })),
        catchError((err) =>
          of<BotStreamEvent>({
            type: 'Error',
            content: err?.message || 'Unable to reach E-Bank AI Assistant.',
          }),
        ),
      );
  }

  askAgentStream() {
    if (!this.query.trim()) return;
    this.lastPrompt = this.query.trim();
    const params = new HttpParams().set('query', this.lastPrompt);
    this.response$ = this.http
      .get('http://localhost:9999/EBANK-BOT/chatStream', {
        params,
        responseType: 'text',
        observe: 'events',
        reportProgress: true,
      })
      .pipe(
        map((event): BotStreamEvent => {
          switch (event.type) {
            case HttpEventType.Sent:
              return { type: 'Sent' };
            case HttpEventType.DownloadProgress:
              return {
                type: 'Response',
                content: (event as HttpDownloadProgressEvent).partialText ?? '',
              };
            case HttpEventType.Response:
              return { type: 'Response', content: event.body ?? '' };
            default:
              return { type: 'Other', data: event };
          }
        }),
        catchError((err) =>
          of<BotStreamEvent>({
            type: 'Error',
            content:
              err?.message ||
              'Unable to reach E-Bank AI Assistant. Make sure ebank-bot and Ollama are running.',
          }),
        ),
      );
  }
}
