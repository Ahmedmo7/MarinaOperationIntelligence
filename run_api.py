#!/usr/bin/env python3
"""Startup script for DockMaster API server."""
import sys
from pathlib import Path

# Add the project root to Python path
project_root = Path(__file__).parent
sys.path.insert(0, str(project_root))

from app.api_server import app

if __name__ == '__main__':
    print("=" * 60)
    print("🚢 DockMaster Operational Intelligence API Server")
    print("=" * 60)
    print()
    print("📡 API Server: http://localhost:8000")
    print("🏥 Health Check: http://localhost:8000/api/health")
    print("🔗 CORS: Enabled for React frontend")
    print()
    print("Available Endpoints:")
    print("  GET  /api/health")
    print("  GET  /api/demo/summary")
    print("  GET  /api/work-orders")
    print("  GET  /api/work-orders/<id>")
    print("  POST /api/work-orders/<id>/analyze")
    print("  POST /api/work-orders/<id>/demo-generate-invoice")
    print("  GET  /api/estimates")
    print("  POST /api/estimates/<id>/demo-create-work-order")
    print("  GET  /api/demo/daily-report")
    print("  POST /api/nudges/<id>/dismiss")
    print("  POST /api/nudges/<id>/snooze")
    print()
    print("=" * 60)
    print()

    app.run(host='0.0.0.0', port=8000, debug=True)
