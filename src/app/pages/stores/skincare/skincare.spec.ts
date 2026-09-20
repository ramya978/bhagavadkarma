import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SkincareComponent } from './skincare';

describe('SkincareComponent', () => {
  let component: SkincareComponent;
  let fixture: ComponentFixture<SkincareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkincareComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SkincareComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
