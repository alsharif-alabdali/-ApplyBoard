import logging
from datetime import timedelta

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.constants import DEFAULT_COLUMN_NAMES
from app.db.session import get_db
from app.models.board import Board
from app.models.column import Column
from app.models.user import User
from app.schemas import Token, UserCreate, UserLogin, UserRead
from app.security import create_access_token, hash_password, verify_password

router = APIRouter()

logger = logging.getLogger("app.auth")
logger.setLevel(logging.INFO)
if not logger.handlers:
    _handler = logging.StreamHandler()
    _handler.setFormatter(logging.Formatter("%(asctime)s %(name)s %(levelname)s: %(message)s"))
    logger.addHandler(_handler)
    logger.propagate = False


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(payload: UserCreate, db: Session = Depends(get_db)):
    # payload.email is already trimmed + lowercased by UserCreate's validator
    existing = db.query(User).filter(User.email == payload.email).first()

    # TEMPORARY DEBUG LOGGING — remove once the auth normalization issue is confirmed fixed.
    # Logs only the normalized email and whether a match was found; never the password or hash.
    logger.info("signup attempt: normalized_email=%s user_found=%s", payload.email, existing is not None)

    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        email=payload.email,
        password_hash=hash_password(payload.password),
        name=payload.name,
    )
    db.add(user)
    db.flush()

    board = Board(user_id=user.id, name="Job Applications")
    db.add(board)
    db.flush()

    for index, name in enumerate(DEFAULT_COLUMN_NAMES):
        db.add(Column(board_id=board.id, name=name, position=index, is_locked=True))

    db.commit()
    access_token = create_access_token(subject=user.email)
    return {"access_token": access_token, "token_type": "bearer", "email": user.email, "name": user.name}


@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    # payload.email is already trimmed + lowercased by UserLogin's validator
    user = db.query(User).filter(User.email == payload.email).first()

    # TEMPORARY DEBUG LOGGING — remove once the auth normalization issue is confirmed fixed.
    # Logs only the normalized email and whether a match was found; never the password or hash.
    logger.info("login attempt: normalized_email=%s user_found=%s", payload.email, user is not None)

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    access_token = create_access_token(subject=user.email)
    return {"access_token": access_token, "token_type": "bearer", "email": user.email, "name": user.name}


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)):
    return current_user
