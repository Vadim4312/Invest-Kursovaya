import client from './client';
import type { Asset } from '../types';

export async function getAssets(): Promise<Asset[]> {
  const response = await client.get<Asset[]>('/assets');
  return response.data;
}

export async function getAsset(id: number): Promise<Asset> {
  const response = await client.get<Asset>(`/assets/${id}`);
  return response.data;
}
