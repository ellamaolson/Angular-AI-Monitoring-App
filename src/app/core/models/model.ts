export interface Model {
  id: string;
  name: string;
  version: string;
  owner: string;
  createdAt: string;
  lastDeployedAt: string;
  tags: string[];
  riskTier: 'low' | 'medium' | 'high';
}
