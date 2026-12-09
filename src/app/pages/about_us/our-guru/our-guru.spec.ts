import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OurGuruComponent } from './our-guru';

// jsdom has no IntersectionObserver (used by the achievements counter)
class IO { observe() {} disconnect() {} }
(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver ??= IO;

describe('OurGuruComponent', () => {
  let component: OurGuruComponent;
  let fixture: ComponentFixture<OurGuruComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OurGuruComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OurGuruComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
