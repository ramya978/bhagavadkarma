import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MysticComponent } from './mystic';

describe('MysticComponent', () => {
  let component: MysticComponent;
  let fixture: ComponentFixture<MysticComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MysticComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(MysticComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
