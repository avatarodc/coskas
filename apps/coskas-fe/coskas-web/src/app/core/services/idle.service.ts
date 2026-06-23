import { Injectable, OnDestroy, signal } from '@angular/core';
import { fromEvent, merge, Subscription, interval } from 'rxjs';
import { take } from 'rxjs/operators';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class IdleService implements OnDestroy {
  private readonly IDLE_TIMEOUT_MS  = 15 * 60 * 1000; // 15 min sans activité → avertissement
  private readonly WARNING_DURATION = 60;               // 60 s de compte à rebours avant logout

  readonly showWarning = signal(false);
  readonly countdown   = signal(this.WARNING_DURATION);

  private idleTimer?:         ReturnType<typeof setTimeout>;
  private countdownSub?:      Subscription;
  private activitySub?:       Subscription;

  constructor(private auth: AuthService) {}

  start() {
    this.stop(); // remet à zéro si déjà lancé

    const activity$ = merge(
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'mousedown'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'touchstart'),
      fromEvent(document, 'scroll'),
      fromEvent(document, 'click'),
    );

    // Réinitialise le timer sur chaque activité, sauf si le modal est déjà ouvert
    this.activitySub = activity$.subscribe(() => {
      if (!this.showWarning()) this.resetIdleTimer();
    });

    this.resetIdleTimer();
  }

  /** L'utilisateur a cliqué "Rester connecté" */
  keepAlive() {
    this.showWarning.set(false);
    this.countdownSub?.unsubscribe();
    this.resetIdleTimer();
  }

  stop() {
    clearTimeout(this.idleTimer);
    this.countdownSub?.unsubscribe();
    this.activitySub?.unsubscribe();
    this.showWarning.set(false);
    this.countdown.set(this.WARNING_DURATION);
  }

  private resetIdleTimer() {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.startWarning(), this.IDLE_TIMEOUT_MS);
  }

  private startWarning() {
    this.showWarning.set(true);
    this.countdown.set(this.WARNING_DURATION);

    this.countdownSub = interval(1000).pipe(take(this.WARNING_DURATION)).subscribe({
      next: () => {
        const remaining = this.countdown() - 1;
        this.countdown.set(remaining);
        if (remaining <= 0) {
          this.stop();
          this.auth.logout();
        }
      },
    });
  }

  ngOnDestroy() { this.stop(); }
}
