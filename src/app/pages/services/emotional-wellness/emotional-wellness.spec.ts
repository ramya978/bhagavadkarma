import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmotionalWellnessComponent } from './emotional-wellness';

describe('EmotionalWellnessComponent', () => {
  let component: EmotionalWellnessComponent;
  let fixture: ComponentFixture<EmotionalWellnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmotionalWellnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(EmotionalWellnessComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
