from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.api.routes.analytics import router as analytics_router
from app.api.routes.auth import router as auth_router
from app.api.routes.boards import router as boards_router
from app.api.routes.cards import router as cards_router
from app.api.routes.ws import router as ws_router
from app.db.session import Base, SessionLocal, engine
from app.models.board import Board
from app.models.card import Card
from app.models.column import Column
from app.models.user import User

app = FastAPI(title="ApplyBoard API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router, prefix="/auth")
app.include_router(boards_router)
app.include_router(cards_router)
app.include_router(analytics_router)
app.include_router(ws_router)


@app.get("/")
def healthcheck() -> dict[str, str]:
    return {"message": "ApplyBoard API is running"}
