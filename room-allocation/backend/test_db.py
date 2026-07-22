import pyodbc
import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

print("=" * 60)
print("TESTING DATABASE CONNECTION")
print("=" * 60)

# Get connection settings from .env
driver = os.getenv('DB_DRIVER')
server = os.getenv('DB_SERVER')
database = os.getenv('DB_DATABASE')
trusted = os.getenv('DB_TRUSTED_CONNECTION')

print(f"\n📋 Connection Settings from .env:")
print(f"   Driver: {driver}")
print(f"   Server: {server}")
print(f"   Database: {database}")
print(f"   Trusted Connection: {trusted}")

# Build connection string
if trusted.lower() == 'yes':
    conn_str = f"DRIVER={{{driver}}};SERVER={server};DATABASE={database};Trusted_Connection=yes;"
else:
    user = os.getenv('DB_USER')
    password = os.getenv('DB_PASSWORD')
    conn_str = f"DRIVER={{{driver}}};SERVER={server};DATABASE={database};UID={user};PWD={password};"

print(f"\n🔗 Connection String (partial): {conn_str[:80]}...")

try:
    print("\n🔄 Attempting to connect...")
    conn = pyodbc.connect(conn_str, timeout=10)
    cursor = conn.cursor()
    
    # Test queries
    cursor.execute("SELECT GETDATE() as server_time, DB_NAME() as db_name, @@VERSION as version")
    result = cursor.fetchone()
    
    print("\n✅ CONNECTION SUCCESSFUL!")
    print("-" * 60)
    print(f"   Server Time: {result.server_time}")
    print(f"   Database: {result.db_name}")
    print(f"   SQL Version: {result.version[:80]}...")
    
    # Check if tables exist
    cursor.execute("""
        SELECT COUNT(*) as count 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_TYPE = 'BASE TABLE'
    """)
    table_count = cursor.fetchone().count
    print(f"\n📊 Tables in database: {table_count}")
    
    if table_count > 0:
        cursor.execute("""
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE'
            ORDER BY TABLE_NAME
        """)
        tables = cursor.fetchall()
        print("\n   Tables:")
        for table in tables:
            print(f"   - {table.TABLE_NAME}")
    
    conn.close()
    print("\n✅ All tests passed! Your Flask app is ready to run.")
    
except Exception as e:
    print(f"\n❌ CONNECTION FAILED!")
    print(f"   Error: {str(e)}")
    print("\n💡 Troubleshooting:")
    print("   1. Make sure SQL Server is running")
    print("   2. Verify the database 'SafeXhostel' exists")
    print("   3. Try opening SSMS to test connection manually")

print("\n" + "=" * 60)