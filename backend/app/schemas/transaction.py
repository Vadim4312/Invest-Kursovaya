from datetime import datetime
from decimal import Decimal
from enum import Enum

from pydantic import BaseModel


class TransactionType(str, Enum):
    BUY = "buy"
    SELL = "sell"


class TransactionBase(BaseModel):
    asset_id: int
    transaction_type: TransactionType
    quantity: Decimal
    price: Decimal
    transaction_date: datetime


class TransactionCreate(TransactionBase):
    pass


class TransactionResponse(TransactionBase):
    id: int
    portfolio_id: int
    total_amount: Decimal
    created_at: datetime
    ticker: str | None = None
    asset_name: str | None = None

    class Config:
        from_attributes = True
