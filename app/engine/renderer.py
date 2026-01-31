"""CLI output rendering."""
from typing import List
from .models import Issue, LLMResponse

try:
    from rich.console import Console
    from rich.table import Table
    from rich.panel import Panel
    from rich.text import Text
    RICH_AVAILABLE = True
except ImportError:
    RICH_AVAILABLE = False


class ReportRenderer:

    def __init__(self, use_rich: bool = True):
        self.use_rich = use_rich and RICH_AVAILABLE
        if self.use_rich:
            self.console = Console()

    def render(self, scenario_id: str, scenario_desc: str,
               issues: List[Issue], llm_response: LLMResponse):
        if self.use_rich:
            self._render_rich(scenario_id, scenario_desc, issues, llm_response)
        else:
            self._render_plain(scenario_id, scenario_desc, issues, llm_response)

    def _render_rich(self, scenario_id: str, scenario_desc: str,
                     issues: List[Issue], llm_response: LLMResponse):
        # Header
        self.console.print()
        self.console.print(Panel(
            f"[bold cyan]{scenario_id}[/bold cyan]\n{scenario_desc}",
            title="[bold]DockMaster Operational Intelligence[/bold]",
            border_style="cyan"
        ))
        self.console.print()

        # Summary
        self.console.print(f"[bold]Summary:[/bold] {llm_response.summary}")
        self.console.print()

        if not llm_response.issues:
            self.console.print("[green]✓ No issues detected[/green]")
            return

        # Issues table
        table = Table(title=f"Detected Issues ({len(llm_response.issues)})")
        table.add_column("ID", style="dim")
        table.add_column("Severity", style="bold")
        table.add_column("Title", style="cyan")
        table.add_column("Confidence", style="yellow")

        severity_colors = {
            "high": "red",
            "medium": "yellow",
            "low": "blue"
        }

        for issue in llm_response.issues:
            # Find original issue for severity
            original = next((i for i in issues if i.issue_id == issue.issue_id), None)
            severity = original.severity if original else "medium"
            color = severity_colors.get(severity, "white")

            table.add_row(
                issue.issue_id,
                f"[{color}]{severity.upper()}[/{color}]",
                issue.what[:60] + "..." if len(issue.what) > 60 else issue.what,
                issue.confidence
            )

        self.console.print(table)
        self.console.print()

        # Detailed explanations
        for idx, issue in enumerate(llm_response.issues, 1):
            self.console.print(f"[bold cyan]Issue {idx}: {issue.issue_id}[/bold cyan]")
            self.console.print()

            self.console.print(f"[bold]What:[/bold] {issue.what}")
            self.console.print()

            self.console.print(f"[bold]Why It Matters:[/bold] {issue.why_it_matters}")
            self.console.print()

            self.console.print("[bold]Next Steps:[/bold]")
            for step_idx, step in enumerate(issue.next_steps, 1):
                self.console.print(f"  {step_idx}. {step}")
            self.console.print()

            self.console.print(f"[bold]DockMaster Path:[/bold] [dim]{issue.dockmaster_path}[/dim]")
            self.console.print()

            if idx < len(llm_response.issues):
                self.console.print("─" * 80)
                self.console.print()

    def _render_plain(self, scenario_id: str, scenario_desc: str,
                      issues: List[Issue], llm_response: LLMResponse):
        print()
        print("=" * 80)
        print("DockMaster Operational Intelligence")
        print("=" * 80)
        print()
        print(f"SCENARIO: {scenario_id}")
        print(f"Description: {scenario_desc}")
        print()
        print(f"Summary: {llm_response.summary}")
        print()

        if not llm_response.issues:
            print("✓ No issues detected")
            return

        print(f"DETECTED ISSUES ({len(llm_response.issues)}):")
        print("-" * 80)

        for idx, issue in enumerate(llm_response.issues, 1):
            original = next((i for i in issues if i.issue_id == issue.issue_id), None)
            severity = original.severity if original else "medium"

            print()
            print(f"Issue {idx}: {issue.issue_id}")
            print(f"Severity: {severity.upper()} | Confidence: {issue.confidence}")
            print()
            print(f"WHAT: {issue.what}")
            print()
            print(f"WHY IT MATTERS: {issue.why_it_matters}")
            print()
            print("NEXT STEPS:")
            for step_idx, step in enumerate(issue.next_steps, 1):
                print(f"  {step_idx}. {step}")
            print()
            print(f"DOCKMASTER PATH: {issue.dockmaster_path}")

            if idx < len(llm_response.issues):
                print()
                print("-" * 80)

        print()
        print("=" * 80)
