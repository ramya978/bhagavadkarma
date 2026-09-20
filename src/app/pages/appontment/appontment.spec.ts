import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppontmentComponent } from './appontment';

describe('AppontmentComponent', () => {
  let component: AppontmentComponent;
  let fixture: ComponentFixture<AppontmentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppontmentComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AppontmentComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
