from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from groq import Groq
from pydantic import BaseModel

import json
import os

from database import init_db, get_db
from models import SignupModel, LoginModel, ChangePasswordModel, AppModel, RunModel, MemoryModel, TemplateModel
from auth import hash_password, verify_password, create_access_token, decode_token

load_dotenv()

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()


# ─────────────── HELPER ───────────────

def get_current_user(authorization: str):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header")

    token = authorization.split(" ")[1]
    user_id = decode_token(token)

    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    return int(user_id)


# ─────────────── AUTH ───────────────

@app.post("/api/auth/signup")
def signup(data: SignupModel):
    db = get_db()
    try:
        hashed = hash_password(data.password)
        db.execute(
            "INSERT INTO users (name, email, password) VALUES (?, ?, ?)",
            (data.name, data.email, hashed),
        )
        db.commit()
        return {"message": "Account created successfully"}
    except Exception:
        raise HTTPException(status_code=400, detail="Email already exists")
    finally:
        db.close()


@app.post("/api/auth/login")
def login(data: LoginModel):
    db = get_db()
    user = db.execute(
        "SELECT * FROM users WHERE email = ?", (data.email,)
    ).fetchone()
    db.close()

    if not user or not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_access_token({"sub": str(user["id"])})
    return {"token": token, "name": user["name"]}


@app.post("/api/auth/change-password")
def change_password(data: ChangePasswordModel, authorization: str = Header(...)):
    user_id = get_current_user(authorization)
    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE id = ?", (user_id,)
    ).fetchone()

    if not user or not verify_password(data.old_password, user["password"]):
        db.close()
        raise HTTPException(status_code=401, detail="Current password incorrect")

    hashed = hash_password(data.new_password)

    db.execute(
        "UPDATE users SET password = ? WHERE id = ?",
        (hashed, user_id),
    )
    db.commit()
    db.close()

    return {"message": "Password changed successfully"}


@app.get("/api/users/me")
def get_user(authorization: str = Header(...)):
    user_id = get_current_user(authorization)
    db = get_db()

    user = db.execute(
        "SELECT id, name, email FROM users WHERE id = ?",
        (user_id,),
    ).fetchone()

    db.close()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return dict(user)


# ─────────────── APP GENERATION ───────────────

@app.post("/api/apps/generate")
def generate_app(data: AppModel, authorization: str = Header(...)):
    user_id = get_current_user(authorization)

    prompt = f"""
You are a senior full-stack developer.

BUILD: {data.description}

Return ONLY a single complete HTML file.
No markdown. No explanation.
Start with <!DOCTYPE html>
"""

    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=6000,
    )

    raw = response.choices[0].message.content.strip()

    if "```" in raw:
        parts = raw.split("```")
        if len(parts) > 1:
            raw = parts[1]

    raw = raw.strip()

    title = data.description[:50]

    if "<title>" in raw and "</title>" in raw:
        try:
            title = raw.split("<title>")[1].split("</title>")[0].strip()
        except Exception:
            pass

    db = get_db()

    cursor = db.execute(
        """INSERT INTO apps 
        (user_id, title, description, workflow, why, role, reusability, code) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            user_id,
            title,
            data.description,
            json.dumps({"type": "production_app"}),
            data.why,
            data.role,
            "High",
            raw,
        ),
    )

    app_id = cursor.lastrowid

    db.commit()
    db.close()

    return {"app_id": app_id, "title": title}


# ─────────────── GET APPS ───────────────

@app.get("/api/apps")
def get_apps(authorization: str = Header(...)):
    user_id = get_current_user(authorization)
    db = get_db()

    apps = db.execute(
        "SELECT * FROM apps WHERE user_id = ? ORDER BY created_at DESC",
        (user_id,),
    ).fetchall()

    db.close()

    return [dict(a) for a in apps]


@app.get("/api/apps/{app_id}")
def get_app(app_id: int, authorization: str = Header(...)):
    user_id = get_current_user(authorization)
    db = get_db()

    app_data = db.execute(
        "SELECT * FROM apps WHERE id = ? AND user_id = ?",
        (app_id, user_id),
    ).fetchone()

    db.close()

    if not app_data:
        raise HTTPException(status_code=404, detail="App not found")

    return dict(app_data)


# ─────────────── DELETE APP ───────────────

@app.delete("/api/apps/{app_id}")
def delete_app(app_id: int, authorization: str = Header(...)):
    user_id = get_current_user(authorization)
    db = get_db()

    app_data = db.execute(
        "SELECT * FROM apps WHERE id = ? AND user_id = ?",
        (app_id, user_id),
    ).fetchone()

    if not app_data:
        db.close()
        raise HTTPException(status_code=404, detail="App not found")

    db.execute("DELETE FROM apps WHERE id = ?", (app_id,))
    db.commit()
    db.close()

    return {"message": "App deleted successfully"}