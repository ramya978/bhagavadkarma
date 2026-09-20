import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhysicalWellnessComponent } from './physical-wellness';

describe('PhysicalWellnessComponent', () => {
  let component: PhysicalWellnessComponent;
  let fixture: ComponentFixture<PhysicalWellnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhysicalWellnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PhysicalWellnessComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
