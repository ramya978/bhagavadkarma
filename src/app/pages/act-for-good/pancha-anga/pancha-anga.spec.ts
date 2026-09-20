import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PanchaAngaComponent } from './pancha-anga';

describe('PanchaAngaComponent', () => {
  let component: PanchaAngaComponent;
  let fixture: ComponentFixture<PanchaAngaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PanchaAngaComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PanchaAngaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
