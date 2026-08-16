import uuid
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Depends, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.portfolio import Portfolio
from app.schemas.portfolio import PortfolioCreate, PortfolioUpdate, PortfolioResponse

router = APIRouter(prefix="/portfolio", tags=["Portfolio"])

@router.post("", response_model=PortfolioResponse)
def save_portfolio(portfolio_in: PortfolioCreate, db: Session = Depends(get_db)):
    """Saves a portfolio to the database."""
    try:
        portfolio_record = Portfolio(
            id=str(uuid.uuid4()),
            name=portfolio_in.name,
            title=portfolio_in.title or "",
            theme=portfolio_in.theme or "midnight",
            portfolio_data=portfolio_in.portfolio_data.model_dump()
        )
        db.add(portfolio_record)
        db.commit()
        db.refresh(portfolio_record)
        return portfolio_record
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save portfolio: {str(e)}"
        )

@router.get("/{id}", response_model=PortfolioResponse)
def get_portfolio(id: str, db: Session = Depends(get_db)):
    """Retrieves a saved portfolio by ID."""
    portfolio_record = db.query(Portfolio).filter(Portfolio.id == id).first()
    if not portfolio_record:
        raise HTTPException(status_code=404, detail="Portfolio not found.")
    return portfolio_record

@router.get("", response_model=List[PortfolioResponse])
def list_portfolios(limit: int = 20, db: Session = Depends(get_db)):
    """Lists saved portfolios."""
    return db.query(Portfolio).order_by(Portfolio.updated_at.desc()).limit(limit).all()

@router.put("/{id}", response_model=PortfolioResponse)
def update_portfolio(id: str, portfolio_update: PortfolioUpdate, db: Session = Depends(get_db)):
    """Updates an existing portfolio."""
    portfolio_record = db.query(Portfolio).filter(Portfolio.id == id).first()
    if not portfolio_record:
        raise HTTPException(status_code=404, detail="Portfolio not found.")
    
    if portfolio_update.name is not None:
        portfolio_record.name = portfolio_update.name
    if portfolio_update.title is not None:
        portfolio_record.title = portfolio_update.title
    if portfolio_update.theme is not None:
        portfolio_record.theme = portfolio_update.theme
    if portfolio_update.portfolio_data is not None:
        portfolio_record.portfolio_data = portfolio_update.portfolio_data.model_dump()

    db.commit()
    db.refresh(portfolio_record)
    return portfolio_record

@router.delete("/{id}")
def delete_portfolio(id: str, db: Session = Depends(get_db)):
    """Deletes a portfolio by ID."""
    portfolio_record = db.query(Portfolio).filter(Portfolio.id == id).first()
    if not portfolio_record:
        raise HTTPException(status_code=404, detail="Portfolio not found.")
    
    db.delete(portfolio_record)
    db.commit()
    return {"success": True, "message": "Portfolio deleted successfully."}
