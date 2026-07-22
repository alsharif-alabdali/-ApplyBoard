from datetime import date, datetime, timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.board import Board
from app.models.card import Card
from app.models.column import Column
from app.schemas import CardCreate, CardRead, CardUpdate
from app.websocket_manager import manager

router = APIRouter(prefix="", tags=["cards"])


def _serialize(card: Card) -> dict:
    return CardRead.model_validate(card).model_dump(mode="json")


@router.post("/cards", response_model=CardRead, status_code=status.HTTP_201_CREATED)
async def create_card(payload: CardCreate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    column = db.query(Column).join(Board, Board.id == Column.board_id).filter(Column.id == payload.column_id, Board.user_id == current_user.id).first()
    if not column:
        raise HTTPException(status_code=404, detail="Column not found")

    position = payload.position if payload.position is not None else db.query(Card).filter(Card.column_id == payload.column_id).count()
    card = Card(
        column_id=payload.column_id,
        company=payload.company,
        role=payload.role,
        location=payload.location,
        deadline=payload.deadline,
        job_url=payload.job_url,
        notes=payload.notes,
        position=position,
    )
    db.add(card)
    db.commit()
    db.refresh(card)
    await manager.broadcast(column.board_id, {"type": "card_created", "card": _serialize(card)})
    return card


@router.patch("/cards/{card_id}", response_model=CardRead)
async def update_card(card_id: int, payload: CardUpdate, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    card = db.query(Card).join(Column, Column.id == Card.column_id).join(Board, Board.id == Column.board_id).filter(Card.id == card_id, Board.user_id == current_user.id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    if payload.company is not None:
        card.company = payload.company
    if payload.role is not None:
        card.role = payload.role
    if payload.location is not None:
        card.location = payload.location
    if payload.deadline is not None:
        card.deadline = payload.deadline
    if payload.job_url is not None:
        card.job_url = payload.job_url
    if payload.notes is not None:
        card.notes = payload.notes

    if payload.column_id is not None or payload.position is not None:
        old_column_id = card.column_id
        old_position = card.position
        new_column_id = payload.column_id if payload.column_id is not None else old_column_id
        new_position = payload.position if payload.position is not None else old_position

        if new_column_id == old_column_id:
            if new_position > old_position:
                db.query(Card).filter(
                    Card.column_id == old_column_id,
                    Card.position > old_position,
                    Card.position <= new_position,
                    Card.id != card.id,
                ).update({Card.position: Card.position - 1})
            elif new_position < old_position:
                db.query(Card).filter(
                    Card.column_id == old_column_id,
                    Card.position >= new_position,
                    Card.position < old_position,
                    Card.id != card.id,
                ).update({Card.position: Card.position + 1})
        else:
            db.query(Card).filter(
                Card.column_id == old_column_id,
                Card.position > old_position,
            ).update({Card.position: Card.position - 1})
            db.query(Card).filter(
                Card.column_id == new_column_id,
                Card.position >= new_position,
            ).update({Card.position: Card.position + 1})

        card.column_id = new_column_id
        card.position = new_position

    db.commit()
    db.refresh(card)
    await manager.broadcast(card.column.board_id, {"type": "card_updated", "card": _serialize(card)})
    return card


@router.delete("/cards/{card_id}", status_code=204)
async def delete_card(card_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    card = db.query(Card).join(Column, Column.id == Card.column_id).join(Board, Board.id == Column.board_id).filter(Card.id == card_id, Board.user_id == current_user.id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    board_id = card.column.board_id
    column_id = card.column_id
    deleted_position = card.position
    db.delete(card)
    db.query(Card).filter(
        Card.column_id == column_id,
        Card.position > deleted_position,
    ).update({Card.position: Card.position - 1})
    db.commit()
    await manager.broadcast(board_id, {"type": "card_deleted", "card_id": card_id})
    return None


@router.get("/deadline-reminders")
def deadline_reminders(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    deadline_cutoff = date.today() + timedelta(days=3)
    cards = (
        db.query(Card)
        .join(Column, Column.id == Card.column_id)
        .join(Board, Board.id == Column.board_id)
        .filter(Board.user_id == current_user.id, Card.deadline != None, Card.deadline <= deadline_cutoff)
        .order_by(Card.deadline.asc())
        .all()
    )
    return {"cards": cards}
