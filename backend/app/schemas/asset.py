from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel


class AssetBase(BaseModel):
    ticker: str
    name: str
    asset_type: str
    currency: str = "USD"


class AssetCreate(AssetBase):
    pass


class AssetResponse(AssetBase):
    id: int

    class Config:
        from_attributes = True


class AssetPriceCreate(BaseModel):
    price: Decimal


class AssetPriceResponse(BaseModel):
    id: int
    asset_id: int
    price: Decimal
    recorded_at: datetime

    class Config:
        from_attributes = True
