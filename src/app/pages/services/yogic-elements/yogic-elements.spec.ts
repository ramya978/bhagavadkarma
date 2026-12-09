import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { YogicElementsComponent } from './yogic-elements';

describe('YogicElementsComponent', () => {
  let component: YogicElementsComponent;
  let fixture: ComponentFixture<YogicElementsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [YogicElementsComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(YogicElementsComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
