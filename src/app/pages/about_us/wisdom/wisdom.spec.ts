import { provideRouter } from '@angular/router';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WisdomComponent } from './wisdom';

describe('WisdomComponent', () => {
  let component: WisdomComponent;
  let fixture: ComponentFixture<WisdomComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WisdomComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(WisdomComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
