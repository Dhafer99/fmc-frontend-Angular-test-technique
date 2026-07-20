export type TaxType = 'Percentage' | 'FixedAmount';
export type TaxStatus = 'Active' | 'Inactive';

export interface Tax {
  id: number;
  name: string;
  type: TaxType;
  value: number;
  status: TaxStatus;
}

export type TaxPayload = Omit<Tax, 'id'>;
