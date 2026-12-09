import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuraMechanismComponent } from './aura-mechanism';

describe('AuraMechanismComponent', () => {
  let component: AuraMechanismComponent;
  let fixture: ComponentFixture<AuraMechanismComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuraMechanismComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AuraMechanismComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
