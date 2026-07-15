export interface Product {
  id: number;
  reference: string;
  nom: string;
  description: string | null;
  prixUnitaireHT: number;
  quantiteStock: number;
  dateCreation: string;
}

export interface CreateProduct {
  reference: string;
  nom: string;
  description: string | null;
  prixUnitaireHT: number;
  quantiteStock: number;
}

export type UpdateProduct = CreateProduct;
