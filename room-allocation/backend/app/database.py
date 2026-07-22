import pyodbc
from contextlib import contextmanager
from .config import config
import logging
import time
import threading

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class Database:
    _connection = None
    _lock = threading.Lock()
    _max_retries = 5
    _retry_delay = 2
    _connection_string = None
    _keep_alive_running = False
    
    @classmethod
    def _get_connection_string(cls):
        """Get connection string from config"""
        if cls._connection_string is None:
            cls._connection_string = config.DB_CONNECTION_STRING
            logger.info(f"📋 Connection string configured for: {config.DB_SERVER}")
        return cls._connection_string
    
    @classmethod
    def _create_connection(cls):
        """Create a new database connection"""
        conn_str = cls._get_connection_string()
        return pyodbc.connect(conn_str, timeout=30, autocommit=False)
    
    @classmethod
    def get_connection(cls):
        """Get a database connection with thread-safe retry logic"""
        with cls._lock:
            # Check if existing connection is alive
            if cls._connection is not None:
                try:
                    cursor = cls._connection.cursor()
                    cursor.execute("SELECT 1")
                    cursor.close()
                    return cls._connection
                except Exception as e:
                    logger.warning(f"Existing connection lost: {str(e)[:50]}")
                    try:
                        cls._connection.close()
                    except:
                        pass
                    cls._connection = None
            
            # Try to establish new connection with retries
            for attempt in range(cls._max_retries):
                try:
                    logger.info(f"🔄 Connecting to SQL Server (attempt {attempt + 1}/{cls._max_retries})...")
                    cls._connection = cls._create_connection()
                    logger.info("✅ Connected to SQL Server successfully!")
                    return cls._connection
                except Exception as e:
                    logger.warning(f"Attempt {attempt + 1} failed: {str(e)[:80]}")
                    if attempt < cls._max_retries - 1:
                        time.sleep(cls._retry_delay)
                    else:
                        logger.error(f"❌ All connection attempts failed")
                        raise
    
    @classmethod
    @contextmanager
    def get_cursor(cls):
        """Get a database cursor with automatic retry on connection loss"""
        max_attempts = 3
        last_error = None
        
        for attempt in range(max_attempts):
            conn = None
            cursor = None
            try:
                conn = cls.get_connection()
                cursor = conn.cursor()
                yield cursor
                conn.commit()
                return
            except Exception as e:
                error_msg = str(e).lower()
                # Check if it's a connection-related error
                if any(keyword in error_msg for keyword in ['connection', 'provider', 'timeout', 'pipe']):
                    logger.warning(f"Connection error, retrying... ({attempt + 1}/{max_attempts})")
                    with cls._lock:
                        if cls._connection:
                            try:
                                cls._connection.close()
                            except:
                                pass
                            cls._connection = None
                    if attempt < max_attempts - 1:
                        time.sleep(1)
                        continue
                last_error = e
                if cursor:
                    try:
                        cursor.close()
                    except:
                        pass
                raise
            
            finally:
                if cursor:
                    try:
                        cursor.close()
                    except:
                        pass
    
    @classmethod
    def close_connection(cls):
        """Close the database connection"""
        with cls._lock:
            if cls._connection:
                try:
                    cls._connection.close()
                except:
                    pass
                cls._connection = None
                logger.info("Database connection closed")
    
    @classmethod
    def start_keep_alive(cls):
        """Start a background thread to keep connection alive"""
        if cls._keep_alive_running:
            return
            
        def keep_alive():
            cls._keep_alive_running = True
            while cls._keep_alive_running:
                try:
                    time.sleep(30)  # Every 30 seconds
                    with cls.get_cursor() as cursor:
                        cursor.execute("SELECT 1")
                    logger.debug("Keep-alive ping sent")
                except Exception as e:
                    logger.debug(f"Keep-alive error: {str(e)[:50]}")
                    # Connection will be re-established on next query
                finally:
                    continue
        
        thread = threading.Thread(target=keep_alive, daemon=True)
        thread.start()
        logger.info("✅ Keep-alive thread started")

def test_connection():
    """Test database connection"""
    try:
        with Database.get_cursor() as cursor:
            cursor.execute("SELECT @@VERSION as version, GETDATE() as server_time")
            result = cursor.fetchone()
            logger.info("✅ Database test successful!")
            return True
    except Exception as e:
        logger.error(f"❌ Database test failed: {str(e)}")
        return False