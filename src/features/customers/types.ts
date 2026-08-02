export type Customer = {
  id: string; name: string; companyName: string | null; email: string | null; phone: string | null;
  addressLine1: string | null; addressLine2: string | null; city: string | null; state: string | null;
  postalCode: string | null; country: string | null; taxRegistrationNumber: string | null; notes: string | null;
  isArchived: boolean; createdAt: string; updatedAt: string;
};
export type CustomerListItem = Pick<Customer, "id" | "name" | "companyName" | "email" | "phone" | "country" | "isArchived" | "updatedAt">;
export type CustomerOption = Pick<Customer, "id" | "name" | "companyName" | "email">;
export type CustomerActionResult = { success: true; customerId?: string } | { success: false; message: string; fieldErrors?: Record<string, string[]> };
