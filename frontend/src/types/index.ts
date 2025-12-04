export interface User {
  id: number;
  email: string;
  full_name: string;
  created_at: string;
}

export interface Portfolio {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Asset {
  id: number;
  ticker: string;
  name: string;
  asset_type: string;
  currency: string;
}

export interface PortfolioAsset {
  id: number;
  asset_id: number;
  ticker: string;
  asset_name: string;
  quantity: string;
  average_price: string;
  current_value: string | null;
}

export interface PortfolioSummary {
  portfolio: Portfolio;
  assets: PortfolioAsset[];
  total_value: string;
  total_invested: string;
  profit_loss: string;
  profit_loss_percent: string;
}

export interface Transaction {
  id: number;
  portfolio_id: number;
  asset_id: number;
  transaction_type: 'buy' | 'sell';
  quantity: string;
  price: string;
  total_amount: string;
  transaction_date: string;
  created_at: string;
  ticker?: string;
  asset_name?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export interface CreatePortfolioRequest {
  name: string;
  description?: string;
}

export interface CreateTransactionRequest {
  asset_id: number;
  transaction_type: 'buy' | 'sell';
  quantity: string;
  price: string;
  transaction_date: string;
}
