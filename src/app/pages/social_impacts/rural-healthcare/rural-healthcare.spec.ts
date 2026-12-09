import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RuralHealthcareComponent } from './rural-healthcare';

describe('RuralHealthcareComponent', () => {
  let component: RuralHealthcareComponent;
  let fixture: ComponentFixture<RuralHealthcareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RuralHealthcareComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(RuralHealthcareComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
