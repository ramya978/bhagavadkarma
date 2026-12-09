import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InnerHushComponent } from './inner-hush';

describe('InnerHushComponent', () => {
  let component: InnerHushComponent;
  let fixture: ComponentFixture<InnerHushComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InnerHushComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(InnerHushComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
