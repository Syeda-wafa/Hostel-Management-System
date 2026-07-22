import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    
    # ========== YOUR DATABASE CONNECTION ==========
    # Server: DESKTOP-KU8HO0Q\SQLEXPRESS04
    # Login: malaika
    # Password: malaika00
    # Database: SafeXhostel
    
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL',
        'mssql+pyodbc://malaika:malaika00@DESKTOP-KU8HO0Q\\SQLEXPRESS04/SafeXhostel?driver=ODBC+Driver+17+for+SQL+Server'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ECHO = True