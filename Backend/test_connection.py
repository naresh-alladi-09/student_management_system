import os
import socket
import sys
import urllib.parse
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / '.env')


def _resolve_db_config():
    database_url = os.environ.get("DATABASE_URL") or os.environ.get("AIVEN_SERVICE_URI")
    if database_url:
        parsed = urllib.parse.urlparse(database_url.strip())
        scheme = (parsed.scheme or "").lower()
        is_pg = scheme in ("postgres", "postgresql", "psql")
        query_params = urllib.parse.parse_qs(parsed.query)
        return {
            "engine": "postgresql" if is_pg else "mysql",
            "host": parsed.hostname or "",
            "port": parsed.port or (5432 if is_pg else 3306),
            "user": urllib.parse.unquote(parsed.username or ("postgres" if is_pg else "avnadmin")),
            "password": urllib.parse.unquote(parsed.password or ""),
            "dbname": parsed.path.lstrip("/") or ("postgres" if is_pg else "defaultdb"),
            "sslmode": (query_params.get("sslmode", [None])[0] or os.environ.get("DB_SSLMODE") or "require").strip(),
        }

    engine_env = (os.environ.get("DB_ENGINE") or "django.db.backends.mysql").lower()
    is_pg = "postgres" in engine_env
    return {
        "engine": "postgresql" if is_pg else "mysql",
        "host": os.environ.get("DB_HOST") or os.environ.get("AIVEN_DB_HOST") or "",
        "port": int(os.environ.get("DB_PORT") or os.environ.get("AIVEN_DB_PORT") or (5432 if is_pg else 22125)),
        "user": os.environ.get("DB_USER") or os.environ.get("AIVEN_DB_USER") or ("postgres" if is_pg else "avnadmin"),
        "password": os.environ.get("DB_PASSWORD") or os.environ.get("AIVEN_PASSWORD") or "",
        "dbname": os.environ.get("DB_NAME") or os.environ.get("AIVEN_DB_NAME") or ("postgres" if is_pg else "defaultdb"),
        "sslmode": (os.environ.get("DB_SSLMODE") or "require").strip(),
    }


def run_connection_test():
    cfg = _resolve_db_config()
    engine = cfg["engine"]
    host = cfg["host"]
    port = cfg["port"]
    user = cfg["user"]
    password = cfg["password"]
    dbname = cfg["dbname"]
    ca_file = BASE_DIR / 'ca.pem'

    print("=" * 60)
    print(f"Testing {engine.upper()} Database Connection")
    print("=" * 60)
    print(f"Engine:   {engine}")
    print(f"Host:     {host}")
    print(f"Port:     {port}")
    print(f"User:     {user}")
    print(f"Database: {dbname}")
    if engine == "mysql":
        print(f"CA File:  {ca_file} (Exists: {ca_file.exists()})")
    else:
        print(f"SSL Mode: {cfg['sslmode']}")
    print("=" * 60)

    if not host:
        print("   [FAIL] Database host is empty. Set DATABASE_URL or DB_HOST in Backend/.env.")
        sys.exit(1)

    try:
        print(f"1. Testing DNS resolution for {host} ...")
        ip = socket.gethostbyname(host)
        print(f"   [OK] DNS resolved successfully: {ip}")
    except Exception as e:
        print(f"   [FAIL] DNS resolution failed: {e}")
        print("\n[NOTE] Check your DATABASE_URL / DB_HOST in Backend/.env.")
        if engine == "postgresql" and "supabase.co" in host and "pooler.supabase.com" not in host:
            print("Tip: Supabase direct hosts are IPv6-only on the free tier. Use the Session Pooler host (*.pooler.supabase.com:5432).")
        sys.exit(1)

    try:
        print(f"2. Testing TCP connection to {host}:{port} ...")
        s = socket.create_connection((host, port), timeout=5)
        s.close()
        print("   [OK] TCP port connection successful.")
    except Exception as e:
        print(f"   [FAIL] TCP connection failed: {e}")
        sys.exit(1)

    if engine == "postgresql":
        try:
            import psycopg
            print("3. Connecting via psycopg (PostgreSQL) ...")
            with psycopg.connect(
                host=host,
                port=port,
                user=user,
                password=password,
                dbname=dbname,
                sslmode=cfg["sslmode"],
                connect_timeout=10,
            ) as conn:
                with conn.cursor() as cursor:
                    cursor.execute("SELECT version();")
                    ver = cursor.fetchone()
                    print(f"   [OK] PostgreSQL Connected! {ver[0]}")
                    cursor.execute(
                        "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename;"
                    )
                    tables = [r[0] for r in cursor.fetchall()]
                    print(f"   [OK] Public tables found ({len(tables)}): {tables}")
            print("\n>>> Connection to PostgreSQL database is 100% SUCCESSFUL! <<<")
        except ImportError:
            print("   [FAIL] psycopg is not installed. Run: pip install \"psycopg[binary]>=3.2.0\"")
            sys.exit(1)
        except Exception as e:
            print(f"   [FAIL] PostgreSQL login/query failed: {e}")
            sys.exit(1)
    else:
        try:
            import MySQLdb
            print("3. Connecting via MySQLdb with SSL ...")
            ssl_dict = {'ca': str(ca_file.resolve())} if ca_file.exists() else None
            conn = MySQLdb.connect(
                host=host,
                port=port,
                user=user,
                passwd=password,
                db=dbname,
                ssl=ssl_dict,
                connect_timeout=5
            )
            cursor = conn.cursor()
            cursor.execute("SELECT VERSION();")
            ver = cursor.fetchone()
            print(f"   [OK] MySQL Connected! Server version: {ver[0]}")
            cursor.execute("SHOW TABLES;")
            tables = cursor.fetchall()
            print(f"   [OK] Tables found: {[t[0] for t in tables]}")
            conn.close()
            print("\n>>> Connection to MySQL database is 100% SUCCESSFUL! <<<")
        except Exception as e:
            print(f"   [FAIL] MySQL login/query failed: {e}")
            sys.exit(1)


if __name__ == '__main__':
    run_connection_test()
