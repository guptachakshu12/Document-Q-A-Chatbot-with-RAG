
import sqlite3
from pathlib import Path

# Same database location as backend/database/database.py
BASE_DIR = Path(__file__).resolve().parent
DATABASE_PATH = BASE_DIR / "chat_history.db"


def migrate_database():
    connection = sqlite3.connect(DATABASE_PATH)
    cursor = connection.cursor()

    try:
        # Check that the conversations table exists
        cursor.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table' AND name = 'conversations'
        """)

        if cursor.fetchone() is None:
            print("Error: conversations table does not exist.")
            return

        # Check that the users table exists
        cursor.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table' AND name = 'users'
        """)

        if cursor.fetchone() is None:
            print("Error: users table does not exist.")
            return

        # Get existing conversation columns
        cursor.execute("PRAGMA table_info(conversations)")
        columns = [column[1] for column in cursor.fetchall()]

        if "user_id" not in columns:
            cursor.execute("""
                ALTER TABLE conversations
                ADD COLUMN user_id VARCHAR
                REFERENCES users(id)
            """)

            print("Added user_id column to conversations.")

        else:
            print("user_id column already exists.")

        # Create the index expected by the SQLAlchemy model
        cursor.execute("""
            CREATE INDEX IF NOT EXISTS ix_conversations_user_id
            ON conversations(user_id)
        """)

        connection.commit()
        print("Database migration completed successfully.")

        # Show how many existing conversations need ownership assignment
        cursor.execute("""
            SELECT COUNT(*)
            FROM conversations
            WHERE user_id IS NULL
        """)

        unassigned = cursor.fetchone()[0]
        print(f"Existing conversations without an owner: {unassigned}")

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


if __name__ == "__main__":
    migrate_database()
