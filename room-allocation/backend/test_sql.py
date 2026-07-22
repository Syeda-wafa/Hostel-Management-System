import pyodbc

print("=" * 60)
print("TESTING SQL SERVER CONNECTION")
print("=" * 60)

# Try to connect
conn_str = "DRIVER={ODBC Driver 17 for SQL Server};SERVER=localhost\\SQLEXPRESS;DATABASE=SafeXhostel;Trusted_Connection=yes;"

try:
    print("\n🔄 Attempting to connect...")
    conn = pyodbc.connect(conn_str, timeout=10)
    cursor = conn.cursor()
    
    cursor.execute("SELECT GETDATE() as server_time, DB_NAME() as db_name")
    result = cursor.fetchone()
    
    print("\n✅ CONNECTION SUCCESSFUL!")
    print(f"   Server Time: {result[0]}")
    print(f"   Database: {result[1]}")
    
    # Test a query on your tables
    cursor.execute("SELECT COUNT(*) FROM Residents")
    count = cursor.fetchone()[0]
    print(f"   Students in database: {count}")
    
    conn.close()
    print("\n✅ SQL Server is working perfectly!")
    
except Exception as e:
    print(f"\n❌ Connection failed: {str(e)}")
    print("\n💡 Troubleshooting:")
    print("   1. Make sure SQL Server is running (it is ✅)")
    print("   2. Check if Windows Authentication is enabled")
    print("   3. Try restarting SQL Server")

print("\n" + "=" * 60)