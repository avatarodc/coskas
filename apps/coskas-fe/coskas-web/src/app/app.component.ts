import { Component, inject, effect } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { IdleService } from './core/services/idle.service';
import { ThemeService } from './core/services/theme.service';
import { IdleWarningComponent } from './shared/components/idle-warning.component';
import { PageLoaderComponent } from './shared/components/page-loader.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, IdleWarningComponent, PageLoaderComponent],
  template: `
    <router-outlet></router-outlet>
    <app-idle-warning/>
    <app-page-loader/>
  `,
})
export class AppComponent {
  private auth  = inject(AuthService);
  private idle  = inject(IdleService);
  private theme = inject(ThemeService);

  constructor() {
    this.theme.init();
    effect(() => {
      if (this.auth.isLogged()) this.idle.start();
      else                       this.idle.stop();
    });
  }
}
