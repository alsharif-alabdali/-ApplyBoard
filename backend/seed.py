from datetime import datetime, timedelta

from app.config import settings
from app.constants import DEFAULT_COLUMN_NAMES
from app.db.session import SessionLocal, Base, engine
from app.models.board import Board
from app.models.card import Card
from app.models.column import Column
from app.models.user import User
from app.security import hash_password


def seed_demo() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    user = db.query(User).filter(User.email == "demo@example.com").first()
    if not user:
        user = User(email="demo@example.com", password_hash=hash_password("demo1234"), name="Demo User")
        db.add(user)
        db.flush()

        board = Board(user_id=user.id, name="Job Applications")
        db.add(board)
        db.flush()

        for index, name in enumerate(DEFAULT_COLUMN_NAMES):
            db.add(Column(board_id=board.id, name=name, position=index, is_locked=True))
        db.flush()

        columns = db.query(Column).filter(Column.board_id == board.id).order_by(Column.position).all()
        sample_cards = [
            (columns[0].id, "OpenAI", "Frontend Engineer", "Remote", datetime.utcnow() + timedelta(days=2), "https://example.com/openai", "Research role fit"),
            (columns[1].id, "Stripe", "Product Designer", "New York", None, "https://example.com/stripe", "Submitted resume"),
            (columns[2].id, "Microsoft", "Data Analyst", "Seattle", datetime.utcnow() + timedelta(days=4), "https://example.com/microsoft", "Phone screen pending"),
            (columns[3].id, "Notion", "Full Stack Engineer", "Remote", datetime.utcnow() + timedelta(days=1), "https://example.com/notion", "Offer discussion"),
            (columns[4].id, "Dropbox", "Backend Engineer", "San Francisco", None, "https://example.com/dropbox", "Rejected after interview"),
        ]

        for position, (column_id, company, role, location, deadline, job_url, notes) in enumerate(sample_cards):
            db.add(Card(column_id=column_id, company=company, role=role, location=location, deadline=deadline.date() if deadline else None, job_url=job_url, notes=notes, position=position))

    db.commit()
    print("Demo seed created successfully")


if __name__ == "__main__":
    seed_demo()
