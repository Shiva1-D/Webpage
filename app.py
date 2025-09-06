from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np

app = Flask(__name__)
# Allow your static site (e.g., http://localhost:5500) to call the API during dev
CORS(app, resources={r"/api/*": {"origins": "*"}})

@app.route("/api/run", methods=["POST"])
def run_algorithm():
    """
    This endpoint runs your backend algorithm with user-provided inputs.
    Replace the demo logic below with your real algorithm.
    """
    payload = request.get_json(force=True) or {}

    # ---- Parse inputs (with defaults for safety) ----
    a = float(payload.get("a", 1.0))          # amplitude or weight
    b = float(payload.get("b", 0.15))         # frequency or slope factor
    noise = float(payload.get("noise", 0.1))  # noise level
    points = int(payload.get("points", 100))  # number of points to generate
    seed = int(payload.get("seed", 42))       # reproducibility

    rng = np.random.default_rng(seed)
    x = np.arange(points)

    # ---- DEMO ALGO (replace with your own) ----
    # Example: noisy sinusoid + trend
    trend = 0.02 * x
    y_true = a * np.sin(b * x) + trend
    y_noisy = y_true + rng.normal(0, noise, size=points)

    # A second output: simple moving average (window=7)
    w = 7
    if points >= w:
        kernel = np.ones(w) / w
        y_smooth = np.convolve(y_noisy, kernel, mode="same")
    else:
        y_smooth = y_noisy  # fallback if too few points

    # Some summary metrics (as an example)
    metrics = {
        "y_min": float(np.min(y_noisy)),
        "y_max": float(np.max(y_noisy)),
        "y_mean": float(np.mean(y_noisy)),
        "points": int(points)
    }

    return jsonify({
        "labels": x.tolist(),
        "series": {
            "raw": y_noisy.tolist(),
            "smooth": y_smooth.tolist(),
            "true": y_true.tolist()
        },
        "metrics": metrics
    })

if __name__ == "__main__":
    # Run the API on http://127.0.0.1:5000
    app.run(debug=True)
