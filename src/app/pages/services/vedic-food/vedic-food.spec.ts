import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VedicFoodComponent } from './vedic-food';

describe('VedicFoodComponent', () => {
  let component: VedicFoodComponent;
  let fixture: ComponentFixture<VedicFoodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VedicFoodComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(VedicFoodComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
