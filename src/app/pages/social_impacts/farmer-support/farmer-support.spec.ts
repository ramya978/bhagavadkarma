import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FarmerSupportComponent } from './farmer-support';

describe('FarmerSupportComponent', () => {
  let component: FarmerSupportComponent;
  let fixture: ComponentFixture<FarmerSupportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FarmerSupportComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(FarmerSupportComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
