import { TaxType } from './tax';

export type OrderStatus = 'Brouillon' | 'Validee' | 'Annulee';
export type DiscountType = 'Percentage' | 'FixedAmount';

export interface OrderLineTax {
  taxId: number;
  taxName: string;
  type: TaxType;
  value: number;
  amount: number;
}

export interface OrderLineDiscount {
  id: number;
  type: DiscountType;
  value: number;
  amount: number;
}

export interface OrderLine {
  id: number;
  productId: number;
  productReference: string;
  productNom: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
  discounts: OrderLineDiscount[];
  montantRemise: number;
  taxes: OrderLineTax[];
  montantTaxe: number;
  totalLigne: number;
  totalTTC: number;
}

export interface CreateDiscount { type: DiscountType; value: number; }
export interface CreateOrderLine {
  productId: number;
  quantite: number;
  taxIds?: number[];
  discounts?: CreateDiscount[];
}

export interface OrderSummary {
  id: number; numero: string; clientId: number; clientNom: string; dateCommande: string;
  statut: OrderStatus; totalHT: number; totalTTC: number; lineCount: number;
}

export interface Order {
  id: number; numero: string; clientId: number; clientNom: string; dateCommande: string;
  statut: OrderStatus; totalHT: number; totalTTC: number; lines: OrderLine[];
}

export interface CreateOrder { clientId: number; lines: CreateOrderLine[]; }
export type UpdateOrder = CreateOrder;
