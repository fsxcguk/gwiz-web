import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { AssetService } from './asset.service';

describe('AssetService', () => {
  let service: AssetService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AssetService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  const payload = {
    id: 'asset-1',
    login_cover: 'https://t3.storageapi.dev/object.jpg?X-Amz-Expires=3600&X-Amz-Signature=abc',
    personal_area_cover: null,
    main_events_cover: null,
    main_classes_cover: null,
    personal_tickets_cover: null,
    personal_bookings_cover: null,
    cancel_cover: null,
    contact_us_cover: null,
    created_at: '2026-01-01T00:00:00Z',
  };

  it('deduplicates concurrent asset requests and preserves the complete URL', () => {
    let first: unknown;
    let second: unknown;
    service.getAssets().subscribe((value) => (first = value));
    service.getAssets().subscribe((value) => (second = value));

    const request = http.expectOne('http://localhost:8000/api/homepage/assets/');
    request.flush({ status: 'success', result: [payload] });

    expect(first).toEqual([payload]);
    expect(second).toEqual([payload]);
    expect((first as typeof payload[])[0].login_cover).toBe(payload.login_cover);
  });

  it('expires the in-memory cache before the 3600-second signed URL lifetime', fakeAsync(() => {
    service.getAssets().subscribe();
    http.expectOne('http://localhost:8000/api/homepage/assets/').flush({ status: 'success', result: [payload] });

    tick(AssetService.CACHE_TTL_MS - 1);
    service.getAssets().subscribe();
    http.expectNone('http://localhost:8000/api/homepage/assets/');

    tick(2);
    service.getAssets().subscribe();
    http.expectOne('http://localhost:8000/api/homepage/assets/').flush({ status: 'success', result: [payload] });
  }));

  it('supports an explicit one-shot refresh', () => {
    service.getAssets().subscribe();
    http.expectOne('http://localhost:8000/api/homepage/assets/').flush({ status: 'success', result: [payload] });

    service.refreshAssets().subscribe();
    http.expectOne('http://localhost:8000/api/homepage/assets/').flush({ status: 'success', result: [payload] });
  });
});
