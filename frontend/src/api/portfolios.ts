import client from './client';
import type { Portfolio, PortfolioSummary, CreatePortfolioRequest } from '../types';

export async function getPortfolios(): Promise<Portfolio[]> {
  const response = await client.get<Portfolio[]>('/portfolios');
  return response.data;
}

export async function getPortfolio(id: number): Promise<Portfolio> {
  const response = await client.get<Portfolio>(`/portfolios/${id}`);
  return response.data;
}

export async function getPortfolioSummary(id: number): Promise<PortfolioSummary> {
  const response = await client.get<PortfolioSummary>(`/portfolios/${id}/summary`);
  return response.data;
}

export async function createPortfolio(data: CreatePortfolioRequest): Promise<Portfolio> {
  const response = await client.post<Portfolio>('/portfolios', data);
  return response.data;
}

export async function updatePortfolio(id: number, data: Partial<CreatePortfolioRequest>): Promise<Portfolio> {
  const response = await client.put<Portfolio>(`/portfolios/${id}`, data);
  return response.data;
}

export async function deletePortfolio(id: number): Promise<void> {
  await client.delete(`/portfolios/${id}`);
}
