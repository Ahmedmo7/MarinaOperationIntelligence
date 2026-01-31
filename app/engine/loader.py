"""Load scenario data from JSON files."""
import json
from pathlib import Path
from typing import Optional
from .models import Scenario


class ScenarioLoader:

    def __init__(self, data_dir: Optional[Path] = None):
        if data_dir is None:
            data_dir = Path(__file__).parent.parent / "data" / "scenarios"
        self.data_dir = Path(data_dir)

    def load(self, scenario_id: str) -> Scenario:
        scenario_path = self.data_dir / f"{scenario_id}.json"

        if not scenario_path.exists():
            available = self.list_scenarios()
            raise FileNotFoundError(
                f"Scenario '{scenario_id}' not found at {scenario_path}\n"
                f"Available scenarios: {', '.join(available)}"
            )

        with open(scenario_path, 'r') as f:
            data = json.load(f)

        return Scenario(**data)

    def list_scenarios(self) -> list[str]:
        if not self.data_dir.exists():
            return []
        return [p.stem for p in self.data_dir.glob("*.json")]
