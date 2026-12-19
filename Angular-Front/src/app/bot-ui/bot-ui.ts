import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  HttpClient,
  HttpDownloadProgressEvent,
  HttpEventType,
  HttpParams,
} from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { MarkdownComponent } from 'ngx-markdown';
import { LoadingService } from '../services/loading';

export interface BotStreamEvent {
  type: 'Sent' | 'Response' | 'Other';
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
  private http = inject(HttpClient);
  public loadService = inject(LoadingService);
  response$?: Observable<BotStreamEvent>;

  askAgent() {
    if (!this.query.trim()) return;
    const params = new HttpParams().set('query', this.query);
    this.response$ = this.http
      .get('http://localhost:9999/EBANK-BOT/chat', {
        params,
        responseType: 'text',
      })
      .pipe(map((content): BotStreamEvent => ({ type: 'Response', content })));
  }

  askAgentStream() {
    if (!this.query.trim()) return;
    const params = new HttpParams().set('query', this.query);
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
      );
  }
}
