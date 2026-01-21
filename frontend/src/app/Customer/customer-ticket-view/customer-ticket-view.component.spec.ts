import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerTicketViewComponent } from './customer-ticket-view.component';

describe('CustomerTicketViewComponent', () => {
  let component: CustomerTicketViewComponent;
  let fixture: ComponentFixture<CustomerTicketViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerTicketViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerTicketViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
