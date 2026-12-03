import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from '@angular/core';
import { environment } from '../../environments/environment';

export interface Contact {
  name: string;
  email: string;
  message: string;
}

declare global {
  interface Window {
    turnstile: any;
  }
}

@Component({
  imports: [],
  selector: 'app-contact',
  styleUrl: './contact.css',
  templateUrl: './contact.html',
})
export class Contact implements AfterViewInit, OnDestroy {
  @ViewChild('turnstileContainer') turnstileContainer!: ElementRef;

  turnstileToken: string | null = null;
  private widgetId: string | null = null;

  constructor(private ngZone: NgZone) {}

  ngAfterViewInit(): void {
    this.initTurnstile();
  }

  private initTurnstile(): void {
    if (!window.turnstile) {
      setTimeout(() => this.initTurnstile(), 100);
      return;
    }

    this.widgetId = window.turnstile.render(
      this.turnstileContainer.nativeElement,
      {
        sitekey: environment.turnstileSiteKey,
        theme: 'dark',
        size: 'flexible',
        callback: (token: string) => {
          this.ngZone.run(() => {
            this.turnstileToken = token;
            console.log('Turnstile verified! Token:', token);
          });
        },
      },
    );
  }

  ngOnDestroy(): void {
    if (this.widgetId && window.turnstile) {
      window.turnstile.remove(this.widgetId);
    }
  }
}
