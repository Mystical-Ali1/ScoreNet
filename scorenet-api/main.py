import json
import numpy as np
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


with open("model_export.json") as f:
    data = json.load(f)

SCALER_MIN   = np.array(data["scaler"]["min"])
SCALER_SCALE = np.array(data["scaler"]["scale"])
W = {k: np.array(v) for k, v in data["weights"].items()}


def batch_norm(x, mean, var, gamma, beta, eps=1e-5):
    return gamma * (x - mean) / np.sqrt(var + eps) + beta

def relu(x):
    return np.maximum(0, x)

def softmax(x):
    e = np.exp(x - x.max())
    return e / e.sum()

def forward(raw_features):
    x = (raw_features - SCALER_MIN) * SCALER_SCALE
    x = relu(batch_norm(W["net.0.weight"] @ x + W["net.0.bias"],
                        W["net.1.running_mean"], W["net.1.running_var"],
                        W["net.1.weight"], W["net.1.bias"]))
    x = relu(batch_norm(W["net.4.weight"] @ x + W["net.4.bias"],
                        W["net.5.running_mean"], W["net.5.running_var"],
                        W["net.5.weight"], W["net.5.bias"]))
    x = relu(W["net.8.weight"] @ x + W["net.8.bias"])
    x = W["net.10.weight"] @ x + W["net.10.bias"]
    return softmax(x)


class MatchRequest(BaseModel):
    home_rank:  float
    home_pts:   float
    away_rank:  float
    away_pts:   float
    neutral:    bool = True

@app.get("/")
def root():
    return {"status": "ScoreNet API running"}

@app.post("/predict")
def predict(req: MatchRequest):
    home_form = max(0.3, min(0.9, 1 - req.home_rank / 220))
    away_form = max(0.3, min(0.9, 1 - req.away_rank / 220))

    raw = np.array([
        req.home_rank - req.away_rank,   # rank_diff
        req.home_pts  - req.away_pts,    # pts_diff
        home_form     - away_form,       # form_diff
        float(req.neutral),              # is_neutral
        req.home_rank, req.away_rank,    # individual ranks
        req.home_pts,  req.away_pts,     # individual points
    ])

    away_win, draw, home_win = forward(raw)

    return {
        "home_win": round(float(home_win), 4),
        "draw":     round(float(draw),     4),
        "away_win": round(float(away_win), 4),
    }
