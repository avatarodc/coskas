import { Injectable, OnDestroy, signal, inject } from '@angular/core';
import { AuthService } from './auth.service';

export interface DashboardEvent {
  type: string;
  membreNom?: string;
  montant?: number;
  activiteNom?: string;
  timestamp?: string;
}

/**
 * Service WebSocket natif pour le dashboard temps réel.
 * Le token JWT est transmis en paramètre de query (?token=...) car
 * les WebSockets navigateur ne permettent pas d'en-têtes personnalisés.
 * Côté serveur, JwtHandshakeInterceptor valide le token avant d'accepter la connexion.
 */
@Injectable({ providedIn: 'root' })
export class DashboardWsService implements OnDestroy {

  private readonly authService = inject(AuthService);

  private ws?: WebSocket;
  readonly lastEvent = signal<DashboardEvent | null>(null);
  readonly connected = signal(false);
  private reconnectTimer?: ReturnType<typeof setTimeout>;

  connect(): void {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    const token = this.authService.getToken();
    if (!token) {
      // Pas connecté — ne pas tenter de connexion WebSocket
      return;
    }

    const wsUrl = this.buildWsUrl(token);
    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.connected.set(true);
      };

      this.ws.onclose = () => {
        this.connected.set(false);
        this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.connected.set(false);
      };

      this.ws.onmessage = (e: MessageEvent) => {
        try {
          this.lastEvent.set(JSON.parse(e.data) as DashboardEvent);
        } catch {
          // ignore les frames non-parsables (heartbeats SockJS, etc.)
        }
      };
    } catch {
      this.scheduleReconnect();
    }
  }

  disconnect(): void {
    clearTimeout(this.reconnectTimer);
    this.ws?.close();
    this.ws = undefined;
    this.connected.set(false);
  }

  private scheduleReconnect(): void {
    clearTimeout(this.reconnectTimer);
    // Récupérer un nouveau token avant de se reconnecter
    this.reconnectTimer = setTimeout(() => this.connect(), 5000);
  }

  /**
   * Construit l'URL WebSocket avec le token JWT en paramètre de query.
   * wss: en HTTPS, ws: en HTTP (dev uniquement).
   */
  private buildWsUrl(token: string): string {
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const encodedToken = encodeURIComponent(token);
    return `${proto}://${window.location.host}/ws/websocket?token=${encodedToken}`;
  }

  ngOnDestroy(): void {
    this.disconnect();
  }
}
