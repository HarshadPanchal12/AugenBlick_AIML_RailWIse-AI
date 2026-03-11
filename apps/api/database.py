"""
RailWise AI - Dual-Mode Graph Database Layer
Uses NetworkX in-memory graph as primary (always works).
Optionally syncs with Neo4j AuraDB when credentials are valid.
"""

import os
import networkx as nx
from dotenv import load_dotenv

load_dotenv()

# ─────────────────────── In-Memory Graph (NetworkX) ───────────────────────

G = nx.DiGraph()

# Stations: (name, lat, lng)
STATIONS = [
    ("CSMT", 18.9398, 72.8354),
    ("Masjid", 18.9515, 72.8378),
    ("Sandhurst Road", 18.9610, 72.8385),
    ("Byculla", 18.9760, 72.8339),
    ("Chinchpokli", 18.9840, 72.8330),
    ("Curry Road", 18.9920, 72.8350),
    ("Parel", 19.0010, 72.8370),
    ("Dadar", 19.0178, 72.8438),
    ("Matunga", 19.0270, 72.8510),
    ("Sion", 19.0440, 72.8620),
    ("Kurla", 19.0664, 72.8806),
    ("Vidyavihar", 19.0780, 72.8920),
    ("Ghatkopar", 19.0865, 72.9080),
    ("Vikhroli", 19.0960, 72.9200),
    ("Kanjurmarg", 19.1130, 72.9340),
    ("Bhandup", 19.1290, 72.9370),
    ("Nahur", 19.1430, 72.9510),
    ("Mulund", 19.1630, 72.9560),
    ("Thane", 19.1860, 72.9759),
    ("Churchgate", 18.9353, 72.8274),
    ("Marine Lines", 18.9440, 72.8234),
    ("Charni Road", 18.9510, 72.8190),
    ("Grant Road", 18.9590, 72.8188),
    ("Mumbai Central", 18.9690, 72.8195),
    ("Mahalaxmi", 18.9830, 72.8215),
    ("Lower Parel", 18.9920, 72.8252),
    ("Elphinstone", 19.0010, 72.8290),
    ("Dadar Western", 19.0178, 72.8420),
    ("Bandra", 19.0553, 72.8407),
    ("Khar Road", 19.0700, 72.8370),
    ("Santacruz", 19.0830, 72.8405),
    ("Vile Parle", 19.0980, 72.8440),
    ("Andheri", 19.1197, 72.8464),
    ("Jogeshwari", 19.1360, 72.8490),
    ("Goregaon", 19.1530, 72.8487),
    ("Malad", 19.1730, 72.8466),
    ("Kandivali", 19.1960, 72.8500),
    ("Borivali", 19.2290, 72.8573),
    ("Dombivli", 19.2187, 73.0866),
    ("Kalyan", 19.2437, 73.1290),
    ("Badlapur", 19.1707, 73.2286),
    ("Panvel", 18.9940, 73.1089),
    ("Vashi", 19.0700, 72.9980),
    ("Nerul", 19.0380, 73.0180),
]

# Tracks: (from, to, time_mins)
TRACKS = [
    # Central Line
    ("CSMT", "Masjid", 2),
    ("Masjid", "Sandhurst Road", 3),
    ("Sandhurst Road", "Byculla", 3),
    ("Byculla", "Chinchpokli", 2),
    ("Chinchpokli", "Curry Road", 2),
    ("Curry Road", "Parel", 2),
    ("Parel", "Dadar", 4),
    ("Dadar", "Matunga", 3),
    ("Matunga", "Sion", 4),
    ("Sion", "Kurla", 5),
    ("Kurla", "Vidyavihar", 3),
    ("Vidyavihar", "Ghatkopar", 3),
    ("Ghatkopar", "Vikhroli", 4),
    ("Vikhroli", "Kanjurmarg", 3),
    ("Kanjurmarg", "Bhandup", 3),
    ("Bhandup", "Nahur", 3),
    ("Nahur", "Mulund", 4),
    ("Mulund", "Thane", 5),
    # Western Line
    ("Churchgate", "Marine Lines", 2),
    ("Marine Lines", "Charni Road", 2),
    ("Charni Road", "Grant Road", 2),
    ("Grant Road", "Mumbai Central", 3),
    ("Mumbai Central", "Mahalaxmi", 3),
    ("Mahalaxmi", "Lower Parel", 2),
    ("Lower Parel", "Elphinstone", 2),
    ("Elphinstone", "Dadar Western", 3),
    ("Dadar Western", "Bandra", 7),
    ("Bandra", "Khar Road", 3),
    ("Khar Road", "Santacruz", 3),
    ("Santacruz", "Vile Parle", 3),
    ("Vile Parle", "Andheri", 4),
    ("Andheri", "Jogeshwari", 3),
    ("Jogeshwari", "Goregaon", 4),
    ("Goregaon", "Malad", 4),
    ("Malad", "Kandivali", 4),
    ("Kandivali", "Borivali", 5),
    # Harbour Line / Cross connections
    ("Thane", "Dombivli", 15),
    ("Dombivli", "Kalyan", 12),
    ("Kalyan", "Badlapur", 20),
    ("Kurla", "Vashi", 18),
    ("Vashi", "Nerul", 10),
    ("Nerul", "Panvel", 15),
    # Junction connections (cross-line transfers)
    ("Dadar", "Dadar Western", 3),
    ("Kurla", "Andheri", 20),
]


def initialize_graph():
    """Initialize the in-memory NetworkX graph with station and track data."""
    G.clear()
    for name, lat, lng in STATIONS:
        G.add_node(name, lat=lat, lng=lng)
    for src, dst, time_mins in TRACKS:
        G.add_edge(src, dst, time_mins=time_mins, active_delay=0)
        G.add_edge(dst, src, time_mins=time_mins, active_delay=0)
    print(f"Graph initialized: {G.number_of_nodes()} stations, {G.number_of_edges()} track segments")


# Initialize on module load
initialize_graph()


# ─────────────────────── Optional Neo4j Sync ───────────────────────

_neo4j_driver = None


def get_neo4j_driver():
    global _neo4j_driver
    if _neo4j_driver is not None:
        return _neo4j_driver
    uri = os.getenv("NEO4J_URI")
    user = os.getenv("NEO4J_USERNAME")
    pwd = os.getenv("NEO4J_PASSWORD")
    if uri and user and pwd:
        try:
            from neo4j import GraphDatabase
            _neo4j_driver = GraphDatabase.driver(uri, auth=(user, pwd))
            _neo4j_driver.verify_connectivity()
            print("Neo4j AuraDB connected successfully!")
            return _neo4j_driver
        except Exception as e:
            print(f"Neo4j connection failed (using in-memory graph): {e}")
    return None


def sync_to_neo4j():
    """Optionally sync the in-memory graph to Neo4j."""
    driver = get_neo4j_driver()
    if not driver:
        return False
    try:
        with driver.session() as session:
            session.run("MATCH (n) DETACH DELETE n")
            for name, data in G.nodes(data=True):
                session.run(
                    "CREATE (s:Station {name: $name, lat: $lat, lng: $lng})",
                    name=name, lat=data["lat"], lng=data["lng"],
                )
            for src, dst, data in G.edges(data=True):
                session.run(
                    "MATCH (a:Station {name: $src}), (b:Station {name: $dst}) "
                    "CREATE (a)-[:CONNECTED_TO {time_mins: $time, active_delay: $delay}]->(b)",
                    src=src, dst=dst, time=data["time_mins"], delay=data["active_delay"],
                )
        print("Synced graph to Neo4j successfully!")
        return True
    except Exception as e:
        print(f"Neo4j sync failed: {e}")
        return False
