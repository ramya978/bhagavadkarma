import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LivelihoodComponent } from './livelihood';

describe('LivelihoodComponent', () => {
  let component: LivelihoodComponent;
  let fixture: ComponentFixture<LivelihoodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LivelihoodComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LivelihoodComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
