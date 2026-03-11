from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from typing import Optional
import json

load_dotenv()

from graph_engine import (
    dijkstra_shortest_path,
    simulate_delay_cascade,
    compute_station_centrality,
    detect_congestion_hotspots,
    predict_ticket_confirmation,
    get_full_network,
    inject_delay,
    reset_all_delays,
)
from ai_assistant import get_ai_response
from database import G

app = FastAPI(
    title="RailWise AI",
    description="AI-Powered Railway Network & Passenger Intelligence System",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ──────────────────── Request Models ────────────────────
class RouteRequest(BaseModel):
    source: str
    target: str

class CascadeRequest(BaseModel):
    station: str
    delay_minutes: int
    decay_factor: Optional[float] = 0.6

class TicketRequest(BaseModel):
    waitlist_position: int
    days_before_departure: int
    route_demand: Optional[str] = "medium"

class ChatRequest(BaseModel):
    query: str
    role: Optional[str] = "passenger"

class DelayUpdateRequest(BaseModel):
    station_from: str
    station_to: str
    delay_minutes: int


# ──────────────────── API Routes ────────────────────

@app.get("/")
def root():
    return {"status": "ok", "service": "RailWise AI Backend", "stations": G.number_of_nodes(), "tracks": G.number_of_edges()}

@app.get("/api/network")
def get_network():
    return get_full_network()

@app.get("/api/stations")
def get_stations():
    return [
        {"name": n, "lat": G.nodes[n]["lat"], "lng": G.nodes[n]["lng"]}
        for n in sorted(G.nodes)
    ]

@app.post("/api/route")
def find_route(req: RouteRequest):
    return dijkstra_shortest_path(req.source, req.target)

@app.post("/api/cascade")
def cascade_simulation(req: CascadeRequest):
    return simulate_delay_cascade(req.station, req.delay_minutes, req.decay_factor)

@app.get("/api/centrality")
def centrality_analysis():
    return compute_station_centrality()

@app.get("/api/congestion")
def congestion_hotspots():
    return detect_congestion_hotspots()

@app.post("/api/ticket-prediction")
def ticket_prediction(req: TicketRequest):
    return predict_ticket_confirmation(req.waitlist_position, req.days_before_departure, req.route_demand)

@app.post("/api/chat")
def chat_with_ai(req: ChatRequest):
    context = {
        "network_summary": {"total_stations": G.number_of_nodes(), "total_tracks": G.number_of_edges()},
        "congestion_hotspots": detect_congestion_hotspots()[:5],
        "vulnerability_scores": compute_station_centrality()[:5],
        "user_role": req.role,
    }
    response = get_ai_response(req.query, context)
    return {"response": response, "role": req.role}

@app.post("/api/inject-delay")
def inject_delay_route(req: DelayUpdateRequest):
    inject_delay(req.station_from, req.station_to, req.delay_minutes)
    return {"status": "ok", "message": f"Delay of {req.delay_minutes} mins injected on {req.station_from} <-> {req.station_to}"}

@app.post("/api/reset-delays")
def reset_delays():
    reset_all_delays()
    return {"status": "ok", "message": "All delays reset"}


# ──────────────────── WebSocket ────────────────────

connected_clients: list[WebSocket] = []

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    connected_clients.append(websocket)
    try:
        while True:
            data = await websocket.receive_text()
            network = get_full_network()
            congestion = detect_congestion_hotspots()
            await websocket.send_text(json.dumps({
                "type": "network_update",
                "network": network,
                "congestion": congestion,
            }))
    except WebSocketDisconnect:
        connected_clients.remove(websocket)
