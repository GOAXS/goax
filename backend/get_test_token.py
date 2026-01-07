import jwt
import os
from datetime import datetime, timedelta

# Same secret as auth.py
SECRET_KEY = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")

# Generate token for admin user (user_id=1)
token = jwt.encode({
    'user_id': 1,
    'email': 'admin@goaxs.com',
    'exp': datetime.utcnow() + timedelta(days=30)
}, SECRET_KEY, algorithm='HS256')

print("Test Token:")
print(token)
print("\nUse it like this:")
print(f'curl -X POST http://localhost:8000/api/chat \\')
print(f'  -H "Content-Type: application/json" \\')
print(f'  -H "Authorization: Bearer {token}" \\')
print(f'  -d \'{{"content": "hello"}}\'')
