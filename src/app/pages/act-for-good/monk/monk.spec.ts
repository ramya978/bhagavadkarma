import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MonkComponent } from './monk';

describe('MonkComponent', () => {
  let component: MonkComponent;
  let fixture: ComponentFixture<MonkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MonkComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MonkComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
