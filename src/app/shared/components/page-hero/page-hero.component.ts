import { CommonModule } from '@angular/common';
import { Component, HostListener, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';

import { BreadcrumbComponent } from '@app/components/breadcrumb/breadcrumb.component';
import { AssetService } from '@core/services/asset.service';
import { AssetsPayload } from '@core/models/asset.models';
import { appendMediaCacheBuster } from '@core/utils/media-url.utils';

@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [CommonModule, BreadcrumbComponent],
  templateUrl: './page-hero.component.html',
  styleUrls: ['./page-hero.component.scss'],
})
export class PageHeroComponent implements OnInit, OnChanges {
  @Input() title = '';
  @Input() breadcrumbTitle?: string;

  /** Optional background image (e.g. class image) */
  @Input() backgroundImage?: string;

  /** Optional homepage asset key that can be refreshed once after an image error. */
  @Input() refreshAssetKey?: keyof AssetsPayload;

  /** Fallback if no image passed */
  readonly fallbackImage = 'assets/img/placeholder.jpg';

  /** Whether page has been scrolled a bit (for subtle animation) */
  scrolled = false;
  private cacheNonce = '';
  private resolvedHeroImage = this.fallbackImage;
  private refreshAttempted = false;

  constructor(private assetService: AssetService) {}

  get heroImage(): string {
    return this.resolvedHeroImage;
  }

  ngOnInit(): void {
    this.refreshHeroImage();
    this.updateScrollState();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (_changes['backgroundImage'] || _changes['refreshAssetKey']) {
      this.refreshAttempted = false;
    }
    this.refreshHeroImage();
  }

  onImageError(): void {
    if (this.resolvedHeroImage === this.fallbackImage) {
      return;
    }

    if (this.refreshAssetKey && !this.refreshAttempted) {
      this.refreshAttempted = true;
      this.assetService.refreshAssets().subscribe((assets) => {
        const value = assets[0]?.[this.refreshAssetKey!];
        this.resolvedHeroImage = typeof value === 'string' && value ? value : this.fallbackImage;
      });
      return;
    }

    this.resolvedHeroImage = this.fallbackImage;
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    this.updateScrollState();
  }

  private updateScrollState(): void {
    this.scrolled = window.scrollY > 10;
  }

  private refreshHeroImage(): void {
    const image = this.backgroundImage || this.fallbackImage;
    this.cacheNonce = `${Date.now()}`;
    this.resolvedHeroImage = this.shouldBypassCache(image)
      ? this.appendCacheNonce(image, this.cacheNonce)
      : image;
  }

  private shouldBypassCache(imageUrl: string): boolean {
    if (!imageUrl) return false;
    if (imageUrl.startsWith('assets/') || imageUrl.startsWith('/assets/')) return false;
    return imageUrl.startsWith('http://') || imageUrl.startsWith('https://') || imageUrl.startsWith('/');
  }

  private appendCacheNonce(imageUrl: string, nonce: string): string {
    return appendMediaCacheBuster(imageUrl, nonce);
  }
}
