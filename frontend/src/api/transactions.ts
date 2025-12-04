import client from './client';
import type { Transaction, CreateTransactionRequest } from '../types';

export async function getTransactions(portfolioId: number): Promise<Transaction[]> {
  const response = await client.get<Transaction[]>(`/portfolios/${portfolioId}/transactions`);
  return response.data;
}

export async function createTransaction(portfolioId: number, data: CreateTransactionRequest): Promise<Transaction> {
  const response = await client.post<Transaction>(`/portfolios/${portfolioId}/transactions`, data);
  return response.data;
}

export async function deleteTransaction(transactionId: number): Promise<void> {
  await client.delete(`/transactions/${transactionId}`);
}
