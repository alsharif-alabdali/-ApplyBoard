from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.constants import DEFAULT_COLUMN_NAMES
from app.db.session import get_db
from app.models.board import Board
from app.models.column import Column
from app.models.card import Card
from app.schemas import BoardRead, ColumnRead

router = APIRouter(prefix="/boards", tags=["boards"])

DEFAULT_COLUMN_COUNT = len(DEFAULT_COLUMN_NAMES)


@router.get("/me", response_model=list[BoardRead])
def list_my_boards(current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    boards = db.query(Board).filter(Board.user_id == current_user.id).all()
    return boards


@router.get("/{board_id}/columns", response_model=list[ColumnRead])
def list_columns(board_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    board = db.query(Board).filter(Board.id == board_id, Board.user_id == current_user.id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")

    columns = db.query(Column).filter(Column.board_id == board_id).order_by(Column.position).all()
    return columns


@router.post("/columns", response_model=ColumnRead, status_code=status.HTTP_201_CREATED)
def create_column(payload: dict, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    board_id = payload.get("board_id")
    name = payload.get("name")
    if not board_id or not name:
        raise HTTPException(status_code=400, detail="board_id and name are required")
    if name.strip() in DEFAULT_COLUMN_NAMES:
        raise HTTPException(status_code=400, detail="This name is reserved for a default column")

    board = db.query(Board).filter(Board.id == board_id, Board.user_id == current_user.id).first()
    if not board:
        raise HTTPException(status_code=404, detail="Board not found")

    position = payload.get("position")
    if position is not None and position < DEFAULT_COLUMN_COUNT:
        raise HTTPException(status_code=400, detail=f"Custom columns must have position >= {DEFAULT_COLUMN_COUNT}")
    if position is None:
        position = db.query(Column).filter(Column.board_id == board_id).count()

    column = Column(board_id=board_id, name=name, position=position, is_locked=False)
    db.add(column)
    db.commit()
    db.refresh(column)
    return column


@router.patch("/columns/{column_id}", response_model=ColumnRead)
def update_column(column_id: int, payload: dict, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    column = db.query(Column).join(Board, Board.id == Column.board_id).filter(Column.id == column_id, Board.user_id == current_user.id).first()
    if not column:
        raise HTTPException(status_code=404, detail="Column not found")

    if column.is_locked:
        if "name" in payload or "position" in payload:
            raise HTTPException(status_code=400, detail="Default columns cannot be renamed or reordered")
    elif "position" in payload and payload["position"] is not None and payload["position"] < DEFAULT_COLUMN_COUNT:
        raise HTTPException(status_code=400, detail=f"Custom columns must have position >= {DEFAULT_COLUMN_COUNT}")

    if "name" in payload and payload["name"] is not None:
        column.name = payload["name"]
    if "position" in payload and payload["position"] is not None:
        column.position = payload["position"]
    db.commit()
    db.refresh(column)
    return column


@router.delete("/columns/{column_id}", status_code=204)
def delete_column(column_id: int, current_user=Depends(get_current_user), db: Session = Depends(get_db)):
    column = db.query(Column).join(Board, Board.id == Column.board_id).filter(Column.id == column_id, Board.user_id == current_user.id).first()
    if not column:
        raise HTTPException(status_code=404, detail="Column not found")
    if column.is_locked:
        raise HTTPException(status_code=400, detail="Default columns cannot be deleted")
    db.delete(column)
    db.commit()
    return None
