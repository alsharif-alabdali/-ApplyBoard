from collections import defaultdict
from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.board import Board
from app.models.card import Card
from app.models.column import Column
from app.schemas import AnalyticsResponse

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/{board_id}", response_model=AnalyticsResponse)
def analytics(board_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id, Board.user_id == current_user.id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")

    cards = (
        db.query(Card)
        .join(Column, Column.id == Card.column_id)
        .filter(Column.board_id == board_id)
        .all()
    )

    by_status = defaultdict(int)
    response_count = 0
    weekly_counts = defaultdict(int)

    for card in cards:
        column_name = db.query(Column).filter(Column.id == card.column_id).first().name
        by_status[column_name] += 1
        if card.created_at:
            week_key = card.created_at.strftime("%Y-%W")
            weekly_counts[week_key] += 1

    if cards:
        response_count = sum(1 for card in cards if card.column.name != "Applied")

    total = len(cards)
    response_rate = round((response_count / total) * 100, 2) if total else 0.0
    return {
        "total_applications": total,
        "by_status": dict(by_status),
        "response_rate": response_rate,
        "applications_per_week": dict(sorted(weekly_counts.items())),
    }
