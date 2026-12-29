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
  isActive = false;

  @Input() headerClass!: string;
  @Input() mobileHeaderClass!: string;
  @Input() mobileLogo!: string;
  @Input() mobileSidebarClass!: string;
  @Input() btnClass!: string;
  @Input() logo!: string;
  @Input() isAlert?: boolean;

  logoImg: any;
  mobileLogoImg: any;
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
          this.logoImg = this.appendCacheBuster(result.logo);
          this.mobileLogoImg = this.appendCacheBuster(result.logo);
        } else {
          const fallback = 'assets/img/logo/nobglogo/small_image_transparent.png';
          this.logoImg = this.appendCacheBuster(fallback);
          this.mobileLogoImg = this.appendCacheBuster(fallback);
        }
      },
      (error) => {
        console.log(error);
        // this.displayError(error);
      }
    );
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
