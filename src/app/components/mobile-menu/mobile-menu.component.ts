import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ApiService } from '@core/services/api.service';
import { AuthService } from '@core/services/auth.service';

import { MobileNavItemComponent } from './mobile-nav-item/mobile-nav-item.component';

interface MenuItem {
  title: string;
  link?: string;
  subMenu?: MenuItem[];
  isOpen?: boolean;
}

@Component({
  selector: 'app-mobile-menu',
  imports: [CommonModule, MobileNavItemComponent, RouterLink],
  templateUrl: './mobile-menu.component.html',
  styleUrls: ['./mobile-menu.component.scss'],
})
export class MobileMenuComponent {
  readonly localLogoFallback = 'assets/img/logo/nobglogo/small_image_transparent.png';

  isMenuOpen = false;

  @Input() mobileHeaderClass!: string;
  @Input() mobileSidebarClass!: string;
  @Input() mobileLogo!: string;
  @Input() btnClass!: string;
  menuItems: MenuItem[] = [];
  menu = [
    { title: 'Home', link: '/', isOpen: false },
    { title: 'About', link: '/about' },
    { title: 'Services', isOpen: false, link: '/services' },
    { title: 'Events', link: '/events' },
    { title: 'Classes', link: '/classes' },
  ];

  footer: any;
  showLoader = false;
  showNotification = false;
  message = '';
  private logoFallbackApplied = false;

  constructor(
    private service: ApiService,
    private authService: AuthService // 👈 inject auth
  ) {}

  ngOnInit() {
    this.menuItems = this.menu;
    this.showLoader = true;
    this.service.getResource('homepage/footer').subscribe(
      (data) => {
        if (data && data.status === 'success') {
          this.footer = data.result[0];
          this.showLoader = false;
        } else {
          this.displayError();
        }
      },
      (error) => {
        console.log(error);
        this.displayError();
      }
    );
  }

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get resolvedMobileLogo(): string {
    return this.logoFallbackApplied || !this.mobileLogo
      ? this.localLogoFallback
      : this.mobileLogo;
  }

  onLogoError(): void {
    this.logoFallbackApplied = true;
  }

  logout(): void {
    this.authService.logout(true);
    this.closeMenu();
  }

  displayError() {
    this.showLoader = false;
    this.message = 'information not found';
    this.showNotification = true;
  }

  getBackgroundImage(img: string) {
    return img ? img : 'assets/img/all-images/default-footer-logo.png';
  }

  getGoogleMapsLink(address: string): string {
    if (!address) {
      return 'https://www.google.com/maps';
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu() {
    this.isMenuOpen = false;
  }

  toggleSubMenu(item: MenuItem, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (item.subMenu) {
      item.isOpen = !item.isOpen;
    }
  }
}
