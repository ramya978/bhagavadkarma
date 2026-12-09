import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpiritualWellnessComponent } from './spiritual-wellness';

describe('SpiritualWellnessComponent', () => {
  let component: SpiritualWellnessComponent;
  let fixture: ComponentFixture<SpiritualWellnessComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SpiritualWellnessComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(SpiritualWellnessComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
