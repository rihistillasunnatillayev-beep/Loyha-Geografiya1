import sqlite3
import requests
import random
from database import create_database, add_user, add_climate_data, get_user_data

class ClimateBot:
    def __init__(self):
        self.api_key = "your_api_key_here"  # OpenWeatherMap API kalitini kiriting
        self.base_url = "https://api.openweathermap.org/data/2.5/weather"
        create_database()
    
    def get_weather(self, city):
        """Shahar ob-havosini olish"""
        try:
            # API kalit bo'lmasa, tasodifiy ma'lumot qaytaramiz
            if self.api_key == "your_api_key_here":
                return {
                    'temperature': round(random.uniform(-10, 40), 1),
                    'humidity': random.randint(30, 90),
                    'pressure': random.randint(990, 1030),
                    'description': random.choice(['Quyoshli', 'Bulutli', 'Yomg\'irli', 'Qorli'])
                }
            
            params = {
                'q': city,
                'appid': self.api_key,
                'units': 'metric'
            }
            
            response = requests.get(self.base_url, params=params)
            data = response.json()
            
            if response.status_code == 200:
                return {
                    'temperature': data['main']['temp'],
                    'humidity': data['main']['humidity'],
                    'pressure': data['main']['pressure'],
                    'description': data['weather'][0]['description']
                }
            else:
                return None
                
        except Exception as e:
            print(f"Xatolik: {e}")
            return None
    
    def register_user(self, username, email):
        """Foydalanuvchini ro'yxatdan o'tkazish"""
        user_id = add_user(username, email)
        return user_id is not None
    
    def save_weather_data(self, username, city):
        """Ob-havo ma'lumotlarini saqlash"""
        user, _ = get_user_data(username)
        
        if not user:
            print("Foydalanuvchi topilmadi!")
            return False
        
        weather = self.get_weather(city)
        if weather:
            add_climate_data(
                user[0], city, 
                weather['temperature'],
                weather['humidity'],
                weather['pressure'],
                weather['description']
            )
            return True
        else:
            print("Ob-havo ma'lumotlarini olishning iloji bo'lmadi!")
            return False
    
    def show_user_history(self, username):
        """Foydalanuvchi tarixini ko'rsatish"""
        user, climate_data = get_user_data(username)
        
        if not user:
            print("Foydalanuvchi topilmadi!")
            return
        
        print(f"\n{username} ning ma'lumotlari:")
        print(f"Email: {user[2]}")
        print("Ob-havo tarixi:")
        
        for data in climate_data:
            print(f"  Shahar: {data[2]}")
            print(f"  Harorat: {data[3]}°C")
            print(f"  Namlik: {data[4]}%")
            print(f"  Bosim: {data[5]} hPa")
            print(f"  Tavsif: {data[6]}")
            print(f"  Vaqt: {data[7]}")
            print("-" * 30)

def main():
    bot = ClimateBot()
    
    while True:
        print("\n=== Iqlim Boti ===")
        print("1. Ro'yxatdan o'tish")
        print("2. Ob-havoni tekshirish")
        print("3. Ma'lumotlar tarixini ko'rish")
        print("4. Chiqish")
        
        choice = input("Tanlang (1-4): ")
        
        if choice == "1":
            username = input("Foydalanuvchi nomi: ")
            email = input("Email: ")
            if bot.register_user(username, email):
                print("Ro'yxatdan o'tdingiz!")
            else:
                print("Ro'yxatdan o'tishda xatolik!")
        
        elif choice == "2":
            username = input("Foydalanuvchi nomi: ")
            city = input("Shahar nomi: ")
            if bot.save_weather_data(username, city):
                weather = bot.get_weather(city)
                print(f"\n{city} shahridagi ob-havo:")
                print(f"Harorat: {weather['temperature']}°C")
                print(f"Namlik: {weather['humidity']}%")
                print(f"Bosim: {weather['pressure']} hPa")
                print(f"Tavsif: {weather['description']}")
        
        elif choice == "3":
            username = input("Foydalanuvchi nomi: ")
            bot.show_user_history(username)
        
        elif choice == "4":
            print("Xayr!")
            break
        
        else:
            print("Noto'g'ri tanlov!")

if __name__ == "__main__":
    main()
