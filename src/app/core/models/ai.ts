export interface DraftOrderLine {
  productId: number;
  productReference: string;
  productNom: string;
  quantite: number;
  prixUnitaire: number;
  totalLigne: number;
  stockDisponible: number;
}

export interface AiAssistantResponse {
  intent: 'commande' | 'analyse';
  proposal: DraftOrderProposal | null;
  answer: string | null;
}

export interface DraftOrderProposal {
  clientId: number | null;
  clientNom: string | null;
  clientGuess: string | null;
  lines: DraftOrderLine[];
  totalHT: number;
  totalTTC: number;
  warnings: string[];
  notes: string | null;
}
