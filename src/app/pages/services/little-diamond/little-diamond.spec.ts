import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LittleDiamondComponent } from './little-diamond';

describe('LittleDiamondComponent', () => {
  let component: LittleDiamondComponent;
  let fixture: ComponentFixture<LittleDiamondComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LittleDiamondComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LittleDiamondComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
