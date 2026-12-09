import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MahaVashyaComponent } from './maha-vashya';

describe('MahaVashyaComponent', () => {
  let component: MahaVashyaComponent;
  let fixture: ComponentFixture<MahaVashyaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MahaVashyaComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MahaVashyaComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
