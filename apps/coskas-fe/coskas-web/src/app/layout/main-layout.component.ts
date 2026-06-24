import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from './sidebar/sidebar.component';
import { HeaderComponent } from './header/header.component';
import { ToastComponent } from '../shared/components/toast.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, ToastComponent],
  template: `
    <div class="flex h-screen overflow-hidden bg-coskas-bg dark:bg-[#0a0a0a]">

      <app-sidebar
        [mobileOpen]="mobileOpen()"
        [collapsed]="collapsed()"
        (closeMobile)="mobileOpen.set(false)">
      </app-sidebar>

      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">

        <app-header
          (toggleMobile)="mobileOpen.set(!mobileOpen())"
          (toggleCollapse)="collapsed.set(!collapsed())">
        </app-header>

        <main class="flex-1 overflow-y-auto p-4 lg:p-6">
          <router-outlet></router-outlet>
        </main>

      </div>
    </div>
    <app-toast></app-toast>
  `,
})
export class MainLayoutComponent {
  mobileOpen = signal(false);
  collapsed  = signal(false);
}
