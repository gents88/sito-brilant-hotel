import { Component, inject, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../../core/services/ai.service';
import { NgClass, DatePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [FormsModule, NgClass, DatePipe, TranslateModule],
  template: `
    <div class="chatbot-wrapper">
      <!-- Floating toggle button -->
      <button
        class="chatbot-toggle"
        (click)="isOpen.set(!isOpen())"
        [attr.aria-label]="isOpen() ? 'Close chat' : 'Open chat'"
      >
        @if (isOpen()) {
          <span class="icon">✕</span>
        } @else {
          <span class="icon">💬</span>
          @if (ai.messages().length) {
            <span class="badge">{{ ai.messages().length }}</span>
          }
        }
      </button>

      <!-- Chat window -->
      @if (isOpen()) {
        <div class="chatbot-window">
          <div class="chat-header">
            <div class="chat-avatar">🤖</div>
            <div>
              <div class="chat-name">Brilant Assistant</div>
              <div class="chat-status">{{ 'chatbot.online' | translate }}</div>
            </div>
            <button class="clear-btn" (click)="ai.clearHistory()" title="Clear chat">🗑</button>
          </div>

          <div class="chat-messages" #messagesContainer>
            @if (!ai.messages().length) {
              <div class="welcome-msg">
                <p>{{ 'chatbot.welcome' | translate }}</p>
                <div class="suggestions">
                  @for (s of suggestions; track s) {
                    <button class="suggestion-chip" (click)="sendSuggestion(s)">{{ s }}</button>
                  }
                </div>
              </div>
            }
            @for (msg of ai.messages(); track $index) {
              <div class="message" [ngClass]="msg.role">
                <div class="bubble">{{ msg.content }}</div>
                <div class="time">{{ msg.timestamp | date:'HH:mm' }}</div>
              </div>
            }
            @if (ai.loading()) {
              <div class="message assistant">
                <div class="bubble typing">
                  <span></span><span></span><span></span>
                </div>
              </div>
            }
          </div>

          <form class="chat-input" (ngSubmit)="send()">
            <input
              [(ngModel)]="userInput"
              name="msg"
              type="text"
              [placeholder]="'chatbot.placeholder' | translate"
              [disabled]="ai.loading()"
              autocomplete="off"
            />
            <button type="submit" [disabled]="!userInput.trim() || ai.loading()">
              ➤
            </button>
          </form>
        </div>
      }
    </div>
  `,
  styles: [`
    .chatbot-wrapper {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      z-index: 9999;
    }
    .chatbot-toggle {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: #d4af37;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 20px rgba(212,175,55,0.4);
      position: relative;
      transition: transform 0.2s, box-shadow 0.2s;
    }
    .chatbot-toggle:hover { transform: scale(1.1); box-shadow: 0 6px 25px rgba(212,175,55,0.5); }
    .icon { font-size: 1.4rem; }
    .badge {
      position: absolute;
      top: -4px;
      right: -4px;
      background: #e74c3c;
      color: #fff;
      font-size: 0.65rem;
      font-weight: 700;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .chatbot-window {
      position: absolute;
      bottom: 70px;
      right: 0;
      width: 360px;
      max-height: 520px;
      background: #1a1f2e;
      border-radius: 16px;
      box-shadow: 0 10px 40px rgba(0,0,0,0.5);
      border: 1px solid rgba(212,175,55,0.2);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .chat-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: rgba(212,175,55,0.08);
      border-bottom: 1px solid rgba(212,175,55,0.15);
    }
    .chat-avatar { font-size: 1.8rem; }
    .chat-name { color: #d4af37; font-weight: 600; font-size: 0.95rem; }
    .chat-status { color: #2ecc71; font-size: 0.75rem; }
    .clear-btn {
      margin-left: auto;
      background: none;
      border: none;
      cursor: pointer;
      font-size: 1rem;
      opacity: 0.5;
      transition: opacity 0.2s;
    }
    .clear-btn:hover { opacity: 1; }
    .chat-messages {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      min-height: 280px;
      max-height: 360px;
    }
    .welcome-msg { color: #aaa; font-size: 0.9rem; text-align: center; }
    .suggestions { display: flex; flex-wrap: wrap; gap: 0.4rem; margin-top: 0.75rem; justify-content: center; }
    .suggestion-chip {
      padding: 0.3rem 0.75rem;
      background: rgba(212,175,55,0.1);
      border: 1px solid rgba(212,175,55,0.3);
      border-radius: 20px;
      color: #d4af37;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .suggestion-chip:hover { background: rgba(212,175,55,0.2); }
    .message { display: flex; flex-direction: column; }
    .message.user { align-items: flex-end; }
    .message.assistant { align-items: flex-start; }
    .bubble {
      max-width: 80%;
      padding: 0.6rem 0.9rem;
      border-radius: 12px;
      font-size: 0.875rem;
      line-height: 1.5;
      white-space: pre-wrap;
    }
    .message.user .bubble { background: #d4af37; color: #0f141e; border-radius: 12px 12px 4px 12px; }
    .message.assistant .bubble { background: rgba(255,255,255,0.07); color: #e0e0e0; border-radius: 12px 12px 12px 4px; }
    .time { font-size: 0.65rem; color: #666; margin-top: 2px; }
    .typing {
      display: flex;
      gap: 4px;
      align-items: center;
      padding: 0.75rem 1rem;
    }
    .typing span {
      width: 6px;
      height: 6px;
      background: #aaa;
      border-radius: 50%;
      animation: bounce 1.2s infinite;
    }
    .typing span:nth-child(2) { animation-delay: 0.2s; }
    .typing span:nth-child(3) { animation-delay: 0.4s; }
    @keyframes bounce {
      0%, 60%, 100% { transform: translateY(0); }
      30% { transform: translateY(-6px); }
    }
    .chat-input {
      display: flex;
      border-top: 1px solid rgba(255,255,255,0.08);
      padding: 0.75rem;
      gap: 0.5rem;
    }
    .chat-input input {
      flex: 1;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 8px;
      padding: 0.5rem 0.75rem;
      color: #e0e0e0;
      font-size: 0.875rem;
      outline: none;
      transition: border-color 0.2s;
    }
    .chat-input input:focus { border-color: rgba(212,175,55,0.4); }
    .chat-input button {
      background: #d4af37;
      border: none;
      border-radius: 8px;
      color: #0f141e;
      padding: 0.5rem 0.9rem;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 700;
      transition: background 0.2s;
    }
    .chat-input button:hover:not(:disabled) { background: #c9a227; }
    .chat-input button:disabled { opacity: 0.4; cursor: not-allowed; }
    @media (max-width: 420px) {
      .chatbot-window { width: calc(100vw - 2rem); right: -1rem; }
    }
  `],
})
export class ChatbotComponent implements AfterViewChecked {
  ai = inject(AiService);
  isOpen = signal(false);
  userInput = '';

  suggestions = [
    'Camere disponibili?',
    'Orari ristorante',
    'Come prenotare?',
    'Servizi hotel',
  ];

  @ViewChild('messagesContainer') private messagesContainer!: ElementRef<HTMLDivElement>;

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom() {
    if (this.messagesContainer) {
      this.messagesContainer.nativeElement.scrollTop =
        this.messagesContainer.nativeElement.scrollHeight;
    }
  }

  send() {
    const text = this.userInput.trim();
    if (!text || this.ai.loading()) return;
    this.userInput = '';
    this.ai.sendMessage(text);
  }

  sendSuggestion(text: string) {
    this.ai.sendMessage(text);
  }
}
