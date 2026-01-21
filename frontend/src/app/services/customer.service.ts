import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CustomerService {
  private apiUrl = 'http://localhost:3000/customers';

  constructor(private http: HttpClient) {}

  getCustomers() {
    return this.http.get<any[]>(this.apiUrl);
  }

  addCustomer(customer: any) {
    return this.http.post(this.apiUrl, customer);
  }

getCustomerById(custId: number) {
  return this.http.get<any>(
    `http://localhost:3000/customers/${custId}`
  );
}

updateCustomer(custId: number, customer: any) {
  return this.http.put(
    `http://localhost:3000/customers/${custId}`,
    customer
  );
}
deleteCustomer(custId: number) {
  return this.http.delete(
    `http://localhost:3000/customers/${custId}`
  );
}


getCustomerProfile(email: string) {
  const encodedEmail = encodeURIComponent(email);
  return this.http.get<{ cust_id: number; name: string }>(
    `${this.apiUrl}/profile/${encodedEmail}`
  );
}
checkCustomerExists(params: any) {
  return this.http.get<any>(
    'http://localhost:3000/customers/check',
    { params }
  );
}
getNextCustomerId() {
  return this.http.get<{ next_cust_id: number }>(
    'http://localhost:3000/customers/next-id'
  );
}


}
