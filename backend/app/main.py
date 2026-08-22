from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routes.auth import router as auth_router
from app.routes.attendance import router as attendance_router
from app.routes.employees import router as employees_router
from app.routes.documents import router as documents_router
from app.routes.dashboard import router as dashboard_router
from app.routes.leave import router as leave_router
from app.routes.payroll import router as payroll_router

app = FastAPI()

app.include_router(auth_router)
app.include_router(attendance_router)
app.include_router(employees_router)
app.include_router(documents_router)
app.include_router(dashboard_router)
app.include_router(leave_router)
app.include_router(payroll_router)


@app.on_event("startup")
def create_database_tables() -> None:
    Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "Dayflow API is running"}


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}
