import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { TopbarComponent } from './topbar.component';

describe('TopbarComponent', () => {
  let component: TopbarComponent;
  let fixture: ComponentFixture<TopbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopbarComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TopbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('starts with the bundled logo fallback', () => {
    expect(component.logoImg).toBe(component.localLogoFallback);
    expect(component.mobileLogoImg).toBe(component.localLogoFallback);
  });

  it('uses the bundled fallback when the API request fails', () => {
    component.onLogoError();

    expect(component.logoImg).toContain(component.localLogoFallback);
    expect(component.mobileLogoImg).toContain(component.localLogoFallback);
  });

  it('does not append cache-busting parameters to signed logo URLs', () => {
    const signedUrl = 'https://t3.storageapi.dev/logo.png?X-Amz-Expires=3600&X-Amz-Signature=test';

    component['setLogo'](signedUrl);

    expect(component.logoImg).toBe(signedUrl);
    expect(component.mobileLogoImg).toBe(signedUrl);
  });
});
