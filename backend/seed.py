from datetime import datetime
from decimal import Decimal

from sqlalchemy.orm import Session

from app.database import engine, SessionLocal, Base
from app.models import User, Asset, Portfolio, PortfolioAsset, Transaction, AssetPrice
from app.utils.security import get_password_hash


def seed_database():
    Base.metadata.create_all(bind=engine)
    db: Session = SessionLocal()

    try:
        existing_user = db.query(User).filter(User.email == "demo@example.com").first()
        if existing_user:
            print("Database already seeded")
            return

        user = User(
            email="demo@example.com",
            hashed_password=get_password_hash("demo123"),
            full_name="Demo User"
        )
        db.add(user)
        db.flush()

        assets_data = [
            {"ticker": "AAPL", "name": "Apple Inc.", "asset_type": "stock", "currency": "USD"},
            {"ticker": "GOOGL", "name": "Alphabet Inc.", "asset_type": "stock", "currency": "USD"},
            {"ticker": "MSFT", "name": "Microsoft Corporation", "asset_type": "stock", "currency": "USD"},
            {"ticker": "BTC", "name": "Bitcoin", "asset_type": "crypto", "currency": "USD"},
            {"ticker": "ETH", "name": "Ethereum", "asset_type": "crypto", "currency": "USD"},
            {"ticker": "TSLA", "name": "Tesla Inc.", "asset_type": "stock", "currency": "USD"},
        ]

        assets = {}
        for asset_data in assets_data:
            asset = Asset(**asset_data)
            db.add(asset)
            db.flush()
            assets[asset_data["ticker"]] = asset

        prices_data = {
            "AAPL": Decimal("178.50"),
            "GOOGL": Decimal("141.25"),
            "MSFT": Decimal("378.90"),
            "BTC": Decimal("43250.00"),
            "ETH": Decimal("2280.00"),
            "TSLA": Decimal("248.50"),
        }

        for ticker, price in prices_data.items():
            asset_price = AssetPrice(
                asset_id=assets[ticker].id,
                price=price,
                recorded_at=datetime.utcnow()
            )
            db.add(asset_price)

        portfolio = Portfolio(
            user_id=user.id,
            name="My Tech Portfolio",
            description="Technology stocks and crypto"
        )
        db.add(portfolio)
        db.flush()

        transactions_data = [
            {"ticker": "AAPL", "quantity": Decimal("10"), "price": Decimal("150.00")},
            {"ticker": "GOOGL", "quantity": Decimal("5"), "price": Decimal("130.00")},
            {"ticker": "BTC", "quantity": Decimal("0.5"), "price": Decimal("40000.00")},
        ]

        for t_data in transactions_data:
            asset = assets[t_data["ticker"]]
            transaction = Transaction(
                portfolio_id=portfolio.id,
                asset_id=asset.id,
                transaction_type="buy",
                quantity=t_data["quantity"],
                price=t_data["price"],
                total_amount=t_data["quantity"] * t_data["price"],
                transaction_date=datetime.utcnow()
            )
            db.add(transaction)

            portfolio_asset = PortfolioAsset(
                portfolio_id=portfolio.id,
                asset_id=asset.id,
                quantity=t_data["quantity"],
                average_price=t_data["price"]
            )
            db.add(portfolio_asset)

        db.commit()
        print("Database seeded successfully!")
        print("Demo user: demo@example.com / demo123")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    seed_database()
