import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';

import { environment } from '@/environments/environment';
import { AssetsPayload } from '@core/models/asset.models';

@Injectable({ providedIn: 'root' })
export class AssetService {
  static readonly CACHE_TTL_MS = 45 * 60 * 1000;

  private readonly baseUrl = `${environment.apiUrl}/homepage/assets/`;
  private readonly contactUrl = `${environment.apiUrl}/homepage/contact`;
  private assetsCache?: { value: AssetsPayload[]; expiresAt: number };
  private assetsRequest$?: Observable<AssetsPayload[]>;
  private contactCache?: { value: any; expiresAt: number };
  private contactRequest$?: Observable<any>;

  constructor(private http: HttpClient) {}

  getAssets(): Observable<AssetsPayload[]> {
    if (this.assetsCache && this.assetsCache.expiresAt > Date.now()) {
      return of(this.assetsCache.value);
    }

    if (!this.assetsRequest$) {
      this.assetsRequest$ = this.http
        .get<{ status: string; result: AssetsPayload[] }>(this.baseUrl)
        .pipe(
          map((res) => res.result || []),
          tap((value) => {
            this.assetsCache = {
              value,
              expiresAt: Date.now() + AssetService.CACHE_TTL_MS,
            };
          }),
          catchError(() => of([])),
          finalize(() => (this.assetsRequest$ = undefined)),
          shareReplay({ bufferSize: 1, refCount: false })
        );
    }
    return this.assetsRequest$;
  }

  refreshAssets(): Observable<AssetsPayload[]> {
    this.assetsCache = undefined;
    return this.getAssets();
  }

  getCover<K extends keyof AssetsPayload>(key: K): Observable<string | null> {
    return this.getAssets().pipe(
      map((assets) => {
        const first = assets[0];
        if (!first) return null;
        const val = first[key];
        return typeof val === 'string' && val.length > 0 ? val : null;
      })
    );
  }

  getContactData(): Observable<any> {
    if (this.contactCache && this.contactCache.expiresAt > Date.now()) {
      return of(this.contactCache.value);
    }

    if (!this.contactRequest$) {
      this.contactRequest$ = this.http
        .get<{ status: string; result: any[] }>(this.contactUrl)
        .pipe(
          map((res) => res.result?.[0] || null),
          tap((value) => {
            this.contactCache = {
              value,
              expiresAt: Date.now() + AssetService.CACHE_TTL_MS,
            };
          }),
          catchError(() => of(null)),
          finalize(() => (this.contactRequest$ = undefined)),
          shareReplay({ bufferSize: 1, refCount: false })
        );
    }
    return this.contactRequest$;
  }

  getGoogleKey(): Observable<string | null> {
    return this.getContactData().pipe(map((contact) => contact?.google_key || null));
  }
}
