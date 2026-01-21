import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerInvViewComponent } from './customer-inv-view.component';

describe('CustomerInvViewComponent', () => {
  let component: CustomerInvViewComponent;
  let fixture: ComponentFixture<CustomerInvViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerInvViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerInvViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
