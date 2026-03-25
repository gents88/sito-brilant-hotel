import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ChatMessage } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class AiService {
  readonly messages = signal<ChatMessage[]>([]);
  readonly loading = signal(false);
  private sessionId: string | null = null;

  constructor(private http: HttpClient) {}

  sendMessage(content: string) {
    this.messages.update((msgs) => [
      ...msgs,
      { role: 'user', content, timestamp: new Date() },
    ]);
    this.loading.set(true);

    return this.http
      .post<{ reply: string; sessionId: string }>(`${environment.apiUrl}/ai/chat`, {
        message: content,
        sessionId: this.sessionId,
      })
      .subscribe({
        next: (res) => {
          this.sessionId = res.sessionId;
          this.messages.update((msgs) => [
            ...msgs,
            { role: 'assistant', content: res.reply, timestamp: new Date() },
          ]);
          this.loading.set(false);
        },
        error: () => {
          this.messages.update((msgs) => [
            ...msgs,
            {
              role: 'assistant',
              content: 'Mi dispiace, si è verificato un errore. Riprova più tardi.',
              timestamp: new Date(),
            },
          ]);
          this.loading.set(false);
        },
      });
  }

  clearHistory() {
    this.messages.set([]);
    this.sessionId = null;
  }
}
