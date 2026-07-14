export type OrderStatus = 'Brouillon' | 'Validee' | 'Annulee';

export interface OrderLine {
  id: number;
  productId: number;
  productReference: string;
  productNom: string;
  quantite: number;
  prixUnitaire: number;
  totalLigne: number;
}

export interface CreateOrderLine {
  productId: number;
  quantite: number;
}

export interface OrderSummary {
  id: number;
  numero: string;
  clientId: number;
  clientNom: string;
  dateCommande: string;
  statut: OrderStatus;
  totalHT: number;
  totalTTC: number;
  lineCount: number;
}

export interface Order {
  id: number;
  numero: string;
  clientId: number;
  clientNom: string;
  dateCommande: string;
  statut: OrderStatus;
  totalHT: number;
  totalTTC: number;
  lines: OrderLine[];
}

export interface CreateOrder {
  clientId: number;
  lines: CreateOrderLine[];
}

export type UpdateOrder = CreateOrder;
