import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TherapeuticWellnessComponent } from './therapeutic-wellness';

describe('TherapeuticWellnessComponent', () => {
  let component: TherapeuticWellnessComponent;
  let fixture: ComponentFixture<TherapeuticWellnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TherapeuticWellnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(TherapeuticWellnessComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
