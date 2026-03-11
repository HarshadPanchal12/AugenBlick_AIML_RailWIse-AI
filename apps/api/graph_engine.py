"""
RailWise AI - Core Graph Algorithm Engine
Implements DSA-focused algorithms for railway network analysis:
  - Dijkstra's shortest path with temporal delay weights
  - BFS-based delay cascade propagation simulation
  - Centrality analysis for vulnerability detection
  - Congestion hotspot detection
  - Ticket confirmation probability model
All algorithms operate on the in-memory NetworkX graph from database.py
"""

import heapq
from collections import deque
from database import G


# ─────────────────────────────────────────────────────────
# 1. DIJKSTRA'S SHORTEST PATH (with delay-aware weights)
# ─────────────────────────────────────────────────────────
def dijkstra_shortest_path(source: str, target: str):
    """
    Finds the shortest path between two stations using Dijkstra's algorithm.
    Edge weight = time_mins + active_delay (temporal weight).
    """
    if source not in G or target not in G:
        return {"path": [], "total_time": -1, "segments": [], "error": "Station not found"}

    # Build adjacency from live graph
    dist = {node: float("inf") for node in G.nodes}
    dist[source] = 0
    prev = {node: None for node in G.nodes}
    edge_info = {}
    pq = [(0, source)]

    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        if u == target:
            break
        for v in G.neighbors(u):
            edge_data = G[u][v]
            w = edge_data["time_mins"] + edge_data["active_delay"]
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
                edge_info[v] = {
                    "base_time": edge_data["time_mins"],
                    "delay": edge_data["active_delay"],
                }
                heapq.heappush(pq, (dist[v], v))

    # Reconstruct path
    path = []
    segments = []
    node = target
    while node is not None:
        path.append(node)
        if prev[node] is not None:
            info = edge_info.get(node, {})
            segments.append({
                "from": prev[node],
                "to": node,
                "base_time": info.get("base_time", 0),
                "delay": info.get("delay", 0),
            })
        node = prev[node]
    path.reverse()
    segments.reverse()

    if dist[target] == float("inf"):
        return {"path": [], "total_time": -1, "segments": [], "error": "No path found"}

    return {"path": path, "total_time": dist[target], "segments": segments}


# ─────────────────────────────────────────────────────────
# 2. BFS DELAY CASCADE PROPAGATION
# ─────────────────────────────────────────────────────────
def simulate_delay_cascade(origin_station: str, initial_delay: int, decay_factor: float = 0.6):
    """
    Simulates how a delay at one station propagates through the network using BFS.
    Each hop reduces the cascading delay by decay_factor.
    """
    if origin_station not in G:
        return []

    cascade = []
    visited = set()
    queue = deque([(origin_station, initial_delay, 0)])
    visited.add(origin_station)

    while queue:
        station, delay, level = queue.popleft()
        cascade.append({
            "station": station,
            "cascaded_delay": round(delay, 1),
            "hop_level": level,
        })
        if delay < 1:
            continue
        for neighbor in G.neighbors(station):
            if neighbor not in visited:
                visited.add(neighbor)
                new_delay = delay * decay_factor
                queue.append((neighbor, new_delay, level + 1))

    return cascade


# ─────────────────────────────────────────────────────────
# 3. CENTRALITY ANALYSIS (Betweenness Centrality)
# ─────────────────────────────────────────────────────────
def compute_station_centrality():
    """
    Computes betweenness centrality for each station.
    Stations appearing most on shortest paths are most critical.
    """
    import networkx as nx
    centrality = nx.betweenness_centrality(G, weight="time_mins", normalized=True)
    result = [
        {"station": s, "centrality_score": round(c * 1000, 1)}
        for s, c in centrality.items()
    ]
    result.sort(key=lambda x: x["centrality_score"], reverse=True)
    return result


# ─────────────────────────────────────────────────────────
# 4. CONGESTION HOTSPOT DETECTION
# ─────────────────────────────────────────────────────────
def detect_congestion_hotspots():
    """
    Identifies stations with highest degree connectivity.
    These are natural congestion chokepoints.
    """
    degrees = dict(G.degree())
    max_deg = max(degrees.values()) if degrees else 1
    hotspots = []
    for station, deg in sorted(degrees.items(), key=lambda x: x[1], reverse=True):
        ratio = deg / max_deg
        risk = "CRITICAL" if ratio > 0.7 else ("HIGH" if ratio > 0.4 else "MODERATE")
        hotspots.append({
            "station": station,
            "connections": deg,
            "risk_level": risk,
        })
    return hotspots


# ─────────────────────────────────────────────────────────
# 5. TICKET CONFIRMATION PROBABILITY
# ─────────────────────────────────────────────────────────
def predict_ticket_confirmation(
    waitlist_position: int,
    days_before_departure: int,
    route_demand: str = "medium",
):
    """
    Predicts the probability of a waitlisted ticket getting confirmed.
    """
    demand_factor = {"low": 1.3, "medium": 1.0, "high": 0.7}
    factor = demand_factor.get(route_demand, 1.0)

    base_prob = max(0, 1.0 - (waitlist_position * 0.08))
    time_boost = min(0.3, days_before_departure * 0.01)
    probability = min(1.0, (base_prob + time_boost) * factor)

    recommendation = ""
    if probability > 0.8:
        recommendation = "High chance of confirmation. Your ticket is likely to be confirmed."
    elif probability > 0.5:
        recommendation = "Moderate chance. Consider keeping this booking but explore alternatives."
    elif probability > 0.2:
        recommendation = "Low chance. We recommend booking an alternative train."
    else:
        recommendation = "Very unlikely to confirm. Book an alternative immediately."

    optimal_booking_days = max(7, int(waitlist_position * 2.5))

    return {
        "confirmation_probability": round(probability * 100, 1),
        "recommendation": recommendation,
        "optimal_booking_days_advance": optimal_booking_days,
        "route_demand": route_demand,
    }


# ─────────────────────────────────────────────────────────
# 6. NETWORK GRAPH DATA FOR VISUALIZATION
# ─────────────────────────────────────────────────────────
def get_full_network():
    """
    Returns the complete network graph data for the 3D visualization layer.
    """
    nodes = [
        {"name": n, "lat": G.nodes[n]["lat"], "lng": G.nodes[n]["lng"]}
        for n in G.nodes
    ]

    seen = set()
    edges = []
    for u, v, data in G.edges(data=True):
        key = tuple(sorted([u, v]))
        if key not in seen:
            seen.add(key)
            edges.append({
                "source": u,
                "target": v,
                "time_mins": data["time_mins"],
                "active_delay": data["active_delay"],
            })

    return {"nodes": nodes, "edges": edges}


# ─────────────────────────────────────────────────────────
# 7. INJECT / RESET DELAYS
# ─────────────────────────────────────────────────────────
def inject_delay(station_from: str, station_to: str, delay_minutes: int):
    """Inject a delay on a track segment."""
    if G.has_edge(station_from, station_to):
        G[station_from][station_to]["active_delay"] = delay_minutes
    if G.has_edge(station_to, station_from):
        G[station_to][station_from]["active_delay"] = delay_minutes


def reset_all_delays():
    """Reset all active delays to 0."""
    for u, v in G.edges:
        G[u][v]["active_delay"] = 0
