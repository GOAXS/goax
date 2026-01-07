from fastapi import APIRouter
from sqlalchemy import create_engine, text
import os

router = APIRouter()

# Database connection
db_path = "/home/appdev/claudebuild/backend/database.db"
engine = create_engine(f'sqlite:///{db_path}')

@router.get("/api/posts")
async def get_posts():
    """Get all blog posts"""
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT * FROM posts ORDER BY created_at DESC"))
            posts = [dict(row._mapping) for row in result]
            return {"status": "success", "posts": posts}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.post("/api/posts")
async def create_post(post: dict):
    """Create a new post"""
    try:
        with engine.connect() as conn:
            conn.execute(
                text("INSERT INTO posts (title, content, author) VALUES (:title, :content, :author)"),
                {"title": post.get("title"), "content": post.get("content"), "author": post.get("author")}
            )
            conn.commit()
            return {"status": "success", "message": "Post created"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.get("/api/products")
async def get_products():
    """Get all products"""
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT * FROM products"))
            products = [dict(row._mapping) for row in result]
            return {"status": "success", "products": products}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.get("/api/tasks")
async def get_tasks():
    """Get all tasks"""
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT * FROM tasks ORDER BY created_at DESC"))
            tasks = [dict(row._mapping) for row in result]
            return {"status": "success", "tasks": tasks}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.post("/api/tasks")
async def create_task(task: dict):
    """Create a new task"""
    try:
        with engine.connect() as conn:
            conn.execute(
                text("INSERT INTO tasks (title, description, completed) VALUES (:title, :description, 0)"),
                {"title": task.get("title"), "description": task.get("description", "")}
            )
            conn.commit()
            return {"status": "success", "message": "Task created"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@router.get("/api/orders")
async def get_orders():
    """Get all orders"""
    try:
        with engine.connect() as conn:
            result = conn.execute(text("SELECT * FROM orders ORDER BY created_at DESC"))
            orders = [dict(row._mapping) for row in result]
            return {"status": "success", "orders": orders}
    except Exception as e:
        return {"status": "error", "message": str(e)}
