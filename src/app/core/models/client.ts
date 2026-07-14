export interface Client {
  id: number;
  nom: string;
  prenomOuRaisonSociale: string;
  email: string;
  telephone: string;
  adresse: string;
  dateCreation: string;
}

export interface CreateClient {
  nom: string;
  prenomOuRaisonSociale: string;
  email: string;
  telephone: string;
  adresse: string;
}

export type UpdateClient = CreateClient;
