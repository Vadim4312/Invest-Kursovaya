from decimal import Decimal

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.user import User
from app.models.portfolio import Portfolio
from app.models.asset import Asset
from app.models.portfolio_asset import PortfolioAsset
from app.models.transaction import Transaction
from app.schemas.transaction import TransactionCreate, TransactionResponse
from app.utils.security import get_current_user

router = APIRouter(tags=["transactions"])


@router.get("/api/portfolios/{portfolio_id}/transactions", response_model=list[TransactionResponse])
def get_transactions(
    portfolio_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == current_user.id
    ).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    transactions = db.query(Transaction).filter(
        Transaction.portfolio_id == portfolio_id
    ).order_by(Transaction.transaction_date.desc()).all()

    result = []
    for t in transactions:
        result.append(TransactionResponse(
            id=t.id,
            portfolio_id=t.portfolio_id,
            asset_id=t.asset_id,
            transaction_type=t.transaction_type,
            quantity=t.quantity,
            price=t.price,
            total_amount=t.total_amount,
            transaction_date=t.transaction_date,
            created_at=t.created_at,
            ticker=t.asset.ticker,
            asset_name=t.asset.name
        ))
    return result


@router.post("/api/portfolios/{portfolio_id}/transactions", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
def create_transaction(
    portfolio_id: int,
    transaction_data: TransactionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    portfolio = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id,
        Portfolio.user_id == current_user.id
    ).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    asset = db.query(Asset).filter(Asset.id == transaction_data.asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    total_amount = transaction_data.quantity * transaction_data.price

    transaction = Transaction(
        portfolio_id=portfolio_id,
        asset_id=transaction_data.asset_id,
        transaction_type=transaction_data.transaction_type.value,
        quantity=transaction_data.quantity,
        price=transaction_data.price,
        total_amount=total_amount,
        transaction_date=transaction_data.transaction_date
    )
    db.add(transaction)

    portfolio_asset = db.query(PortfolioAsset).filter(
        PortfolioAsset.portfolio_id == portfolio_id,
        PortfolioAsset.asset_id == transaction_data.asset_id
    ).first()

    if transaction_data.transaction_type.value == "buy":
        if portfolio_asset:
            old_total = portfolio_asset.quantity * portfolio_asset.average_price
            new_total = old_total + total_amount
            portfolio_asset.quantity += transaction_data.quantity
            portfolio_asset.average_price = new_total / portfolio_asset.quantity
        else:
            portfolio_asset = PortfolioAsset(
                portfolio_id=portfolio_id,
                asset_id=transaction_data.asset_id,
                quantity=transaction_data.quantity,
                average_price=transaction_data.price
            )
            db.add(portfolio_asset)
    else:
        if not portfolio_asset or portfolio_asset.quantity < transaction_data.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient quantity to sell"
            )
        portfolio_asset.quantity -= transaction_data.quantity
        if portfolio_asset.quantity == Decimal("0"):
            db.delete(portfolio_asset)

    db.commit()
    db.refresh(transaction)

    return TransactionResponse(
        id=transaction.id,
        portfolio_id=transaction.portfolio_id,
        asset_id=transaction.asset_id,
        transaction_type=transaction.transaction_type,
        quantity=transaction.quantity,
        price=transaction.price,
        total_amount=transaction.total_amount,
        transaction_date=transaction.transaction_date,
        created_at=transaction.created_at,
        ticker=asset.ticker,
        asset_name=asset.name
    )


@router.delete("/api/transactions/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_transaction(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    transaction = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")

    portfolio = db.query(Portfolio).filter(
        Portfolio.id == transaction.portfolio_id,
        Portfolio.user_id == current_user.id
    ).first()
    if not portfolio:
        raise HTTPException(status_code=404, detail="Portfolio not found")

    db.delete(transaction)
    db.commit()
