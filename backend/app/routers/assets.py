from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.asset import Asset
from app.models.asset_price import AssetPrice
from app.models.user import User
from app.schemas.asset import AssetCreate, AssetResponse, AssetPriceCreate, AssetPriceResponse
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/assets", tags=["assets"])


@router.get("", response_model=list[AssetResponse])
def get_assets(db: Session = Depends(get_db)):
    return db.query(Asset).all()


@router.get("/{asset_id}", response_model=AssetResponse)
def get_asset(asset_id: int, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return asset


@router.post("", response_model=AssetResponse, status_code=status.HTTP_201_CREATED)
def create_asset(
    asset_data: AssetCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    existing = db.query(Asset).filter(Asset.ticker == asset_data.ticker).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Asset with this ticker already exists"
        )

    asset = Asset(
        ticker=asset_data.ticker.upper(),
        name=asset_data.name,
        asset_type=asset_data.asset_type,
        currency=asset_data.currency
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.get("/{asset_id}/prices", response_model=list[AssetPriceResponse])
def get_asset_prices(
    asset_id: int,
    limit: int = 30,
    db: Session = Depends(get_db)
):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    prices = db.query(AssetPrice).filter(
        AssetPrice.asset_id == asset_id
    ).order_by(AssetPrice.recorded_at.desc()).limit(limit).all()
    return prices


@router.post("/{asset_id}/prices", response_model=AssetPriceResponse, status_code=status.HTTP_201_CREATED)
def add_asset_price(
    asset_id: int,
    price_data: AssetPriceCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    price = AssetPrice(
        asset_id=asset_id,
        price=price_data.price
    )
    db.add(price)
    db.commit()
    db.refresh(price)
    return price
