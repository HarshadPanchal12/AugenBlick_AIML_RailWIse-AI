import sys
from database import db

def seed_database():
    print("Clearing existing graph database...")
    db.query("MATCH (n) DETACH DELETE n")

    # (StationName, Lat, Lng)
    stations = [
        ("CSMT", 18.9398, 72.8354),
        ("Masjid", 18.9515, 72.8378),
        ("Sandhurst Road", 18.9610, 72.8385),
        ("Byculla", 18.9760, 72.8339),
        ("Dadar", 19.0178, 72.8438),
        ("Kurla", 19.0664, 72.8806),
        ("Ghatkopar", 19.0865, 72.9080),
        ("Thane", 19.1860, 72.9759),
        ("Borivali", 19.2290, 72.8573),
        ("Andheri", 19.1197, 72.8464),
        ("Bandra", 19.0553, 72.8407),
    ]

    print("Creating stations...")
    for s in stations:
        query = f"CREATE (s:Station {{name: '{s[0]}', lat: {s[1]}, lng: {s[2]}}})"
        db.query(query)

    # (Station1, Station2, time_mins)
    # Adding Central Line + Western Line crossings
    tracks = [
        # Central Line
        ("CSMT", "Masjid", 2),
        ("Masjid", "Sandhurst Road", 3),
        ("Sandhurst Road", "Byculla", 4),
        ("Byculla", "Dadar", 8),
        ("Dadar", "Kurla", 10),
        ("Kurla", "Ghatkopar", 5),
        ("Ghatkopar", "Thane", 15),
        # Western Line
        ("Bandra", "Andheri", 15),
        ("Andheri", "Borivali", 20),
        # Junctions
        ("Dadar", "Bandra", 7),
    ]

    print("Creating tracks (edges)...")
    for t in tracks:
        query = f"""
        MATCH (a:Station {{name: '{t[0]}'}})
        MATCH (b:Station {{name: '{t[1]}'}})
        CREATE (a)-[r:CONNECTED_TO {{time_mins: {t[2]}, active_delay: 0}}]->(b)
        CREATE (b)-[r2:CONNECTED_TO {{time_mins: {t[2]}, active_delay: 0}}]->(a)
        """
        db.query(query)

    print("Seeded graph database successfully.")
    db.close()

if __name__ == "__main__":
    seed_database()
