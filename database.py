import sqlite3
import os

def create_database():
    """Ma'lumotlar bazasini yaratish va jadvallarni yaratish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    # Foydalanuvchilar jadvali
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Fikrlar jadvali
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            topic TEXT NOT NULL,
            comment TEXT NOT NULL,
            rating INTEGER,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    # Iqlim ma'lumotlari jadvali
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS climate_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            city TEXT NOT NULL,
            temperature REAL,
            humidity REAL,
            pressure REAL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users (id)
        )
    ''')
    
    conn.commit()
    conn.close()
    print("Ma'lumotlar bazasi muvaffaqiyatli yaratildi!")

def add_user(username, email, password):
    """Yangi foydalanuvchi qo'shish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    try:
        cursor.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', (username, email, password))
        conn.commit()
        user_id = cursor.lastrowid
        print(f"Foydalanuvchi qo'shildi. ID: {user_id}")
        return user_id
    except sqlite3.IntegrityError:
        print("Bu foydalanuvchi nomi yoki email allaqachon mavjud!")
        return None
    finally:
        conn.close()

def add_climate_data(user_id, city, temperature, humidity, pressure, description):
    """Iqlim ma'lumotlarini qo'shish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO climate_data (user_id, city, temperature, humidity, pressure, description)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (user_id, city, temperature, humidity, pressure, description))
    
    conn.commit()
    conn.close()
    print("Iqlim ma'lumotlari qo'shildi!")

def get_user_data(username):
    """Foydalanuvchi ma'lumotlarini olish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE username = ?', (username,))
    user = cursor.fetchone()
    
    if user:
        cursor.execute('SELECT * FROM climate_data WHERE user_id = ?', (user[0],))
        climate_data = cursor.fetchall()
        conn.close()
        return user, climate_data
    else:
        conn.close()
        return None, None

def get_all_users():
    """Barcha foydalanuvchilarni olish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users')
    users = cursor.fetchall()
    conn.close()
    return users

def login_user(username, password):
    """Foydalanuvchi login qilish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM users WHERE username = ? AND password = ?', (username, password))
    user = cursor.fetchone()
    conn.close()
    return user

def add_comment(user_id, topic, comment, rating):
    """Fikr qo'shish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('INSERT INTO comments (user_id, topic, comment, rating) VALUES (?, ?, ?, ?)', 
                   (user_id, topic, comment, rating))
    conn.commit()
    conn.close()
    print("Fikr qo'shildi!")

def get_user_comments(user_id):
    """Foydalanuvchi fikrlarini olish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM comments WHERE user_id = ? ORDER BY created_at DESC', (user_id,))
    comments = cursor.fetchall()
    conn.close()
    return comments

def get_all_comments():
    """Barcha fikrlarni olish"""
    conn = sqlite3.connect('climate_data.db')
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT c.*, u.username 
        FROM comments c 
        JOIN users u ON c.user_id = u.id 
        ORDER BY c.created_at DESC
    ''')
    comments = cursor.fetchall()
    conn.close()
    return comments

if __name__ == "__main__":
    create_database()
