import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTicketReviewComponent } from './employee-ticket-review.component';

describe('EmployeeTicketReviewComponent', () => {
  let component: EmployeeTicketReviewComponent;
  let fixture: ComponentFixture<EmployeeTicketReviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeTicketReviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeTicketReviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
