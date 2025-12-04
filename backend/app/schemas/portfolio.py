from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class PortfolioBase(BaseModel):
    name: str
    description: str | None = None


class PortfolioCreate(PortfolioBase):
    pass


class PortfolioUpdate(BaseModel):
    name: str | None = None
    description: str | None = None


class PortfolioResponse(PortfolioBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class PortfolioAssetResponse(BaseModel):
    id: int
    asset_id: int
    ticker: str
    asset_name: str
    quantity: Decimal
    average_price: Decimal
    current_value: Decimal | None = None

    class Config:
        from_attributes = True


class PortfolioSummary(BaseModel):
    portfolio: PortfolioResponse
    assets: list[PortfolioAssetResponse]
    total_value: Decimal
    total_invested: Decimal
    profit_loss: Decimal
    profit_loss_percent: Decimal
