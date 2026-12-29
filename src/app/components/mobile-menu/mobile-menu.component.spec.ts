import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { MobileMenuComponent } from './mobile-menu.component';

describe('MobileMenuComponent', () => {
  let component: MobileMenuComponent;
  let fixture: ComponentFixture<MobileMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MobileMenuComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MobileMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the bundled fallback when no logo is supplied', () => {
    expect(component.resolvedMobileLogo).toBe(component.localLogoFallback);
  });

  it('switches to the bundled fallback after a logo load failure', () => {
    component.mobileLogo = 'https://example.test/signed-logo.png';

    component.onLogoError();

    expect(component.resolvedMobileLogo).toBe(component.localLogoFallback);
  });
});
