import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SHARED_IMPORTS } from '@/app/shared/shared-imports';
import { environment } from '@/environments/environment';
import { StickyScrollDirective } from '@core/directives/sticky-scroll.directive';
import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/services/auth.service';
import { appendMediaCacheBuster } from '@core/utils/media-url.utils';

import { MobileMenuComponent } from '../mobile-menu/mobile-menu.component';

@Component({
  selector: 'app-topbar',
  imports: [
    MobileMenuComponent,
    CommonModule,
    StickyScrollDirective,
    RouterLink,
    CommonModule,
    ...SHARED_IMPORTS,
  ],
  templateUrl: './topbar.component.html',
  styleUrls: ['./topbar.component.scss'],
})
export class TopbarComponent implements OnInit {
  readonly localLogoFallback = 'assets/img/logo/nobglogo/small_image_transparent.png';

  isActive = false;

  @Input() headerClass!: string;
  @Input() mobileHeaderClass!: string;
  @Input() mobileLogo!: string;
  @Input() mobileSidebarClass!: string;
  @Input() btnClass!: string;
  @Input() logo!: string;
  @Input() isAlert?: boolean;

  logoImg = this.localLogoFallback;
  mobileLogoImg = this.localLogoFallback;
  private logoFallbackApplied = false;
  message: string | null = '';
  showLoader = false;
  showNotification = false;

  constructor(
    private service: ApiService,
    private authService: AuthService
  ) {}
  ngOnInit(): void {
    this.service.getResource('homepage/banners').subscribe(
      (data) => {
        if (data && data.status === 'success') {
          const result = data.result[0];
          this.setLogo(result?.logo);
        } else {
          this.setLogo(this.localLogoFallback);
        }
      },
      () => this.setLogo(this.localLogoFallback)
    );
  }

  onLogoError(): void {
    if (this.logoFallbackApplied) {
      return;
    }

    this.logoFallbackApplied = true;
    this.setLogo(this.localLogoFallback);
  }

  private setLogo(url: unknown): void {
    const nextLogo = typeof url === 'string' && url.trim() ? url : this.localLogoFallback;
    const resolvedLogo = this.appendCacheBuster(nextLogo);
    this.logoImg = resolvedLogo;
    this.mobileLogoImg = resolvedLogo;
  }

  private appendCacheBuster(url: string): string {
    return appendMediaCacheBuster(url, environment.buildId);
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  logout(): void {
    this.authService.logout(true);
  }
}
