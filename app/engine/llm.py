"""OpenAI integration for generating explanations."""
import json
import os
from typing import List, Optional
from openai import OpenAI
from .models import Scenario, Issue, LLMResponse


class LLMExplainer:

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError(
                "OpenAI API key required. Set OPENAI_API_KEY environment variable."
            )
        self.client = OpenAI(api_key=self.api_key)

    def explain(self, scenario: Scenario, issues: List[Issue]) -> Optional[LLMResponse]:
        if not issues:
            return LLMResponse(
                summary="No workflow issues detected in this scenario.",
                issues=[]
            )

        prompt = self._build_prompt(scenario, issues)

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "system",
                        "content": self._get_system_prompt()
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.3,
                response_format={"type": "json_object"}
            )

            content = response.choices[0].message.content
            parsed = json.loads(content)
            return LLMResponse(**parsed)

        except Exception as e:
            print(f"Warning: LLM call failed: {e}")
            # Fallback to deterministic text
            return self._fallback_explanation(scenario, issues)

    def _get_system_prompt(self) -> str:
        return """You are an expert in DockMaster marina management software workflows.

        Your job is to explain workflow issues in clear, actionable language for marina operators.

        CRITICAL CONSTRAINTS:
        - You MUST return valid JSON matching this exact schema:
        {
            "summary": "Brief overview of scenario state",
            "issues": [
            {
                "issue_id": "matching the provided issue_id",
                "what": "Clear description of what is wrong",
                "why_it_matters": "Business impact (revenue, operations, compliance)",
                "next_steps": ["Step 1", "Step 2"],
                "dockmaster_path": "Service Management > ...",
                "confidence": "high|medium|low"
            }
            ]
        }
        - Use ONLY the DockMaster screen paths provided in the detection evidence
        - Reference ONLY the scenario state provided as evidence
        - Do NOT invent features, fields, or workflows not mentioned
        - Keep explanations concise and actionable
        - Set confidence based on evidence completeness (high=complete, medium=partial, low=unclear)
        - Focus on revenue/operational impact in "why_it_matters"

        Your output will be parsed as JSON, so it must be valid."""

    def _build_prompt(self, scenario: Scenario, issues: List[Issue]) -> str:
        prompt_parts = [
            f"SCENARIO: {scenario.scenario_id}",
            f"Description: {scenario.description}",
            "",
            "SCENARIO STATE:",
            f"- Estimates: {len(scenario.estimates)}",
            f"- Work Orders: {len(scenario.work_orders)}",
            ""
        ]

        for est in scenario.estimates:
            prompt_parts.append(
                f"  Estimate {est.id}: status={est.status}, "
                f"amount=${est.total_amount:,.2f}"
            )

        for wo in scenario.work_orders:
            total_charges = sum(
                c.amount for op in wo.operations for c in op.charges
            )
            unbilled_charges = sum(
                c.amount for op in wo.operations for c in op.charges if not c.billed
            )
            prompt_parts.extend([
                f"  Work Order {wo.id}:",
                f"    - status={wo.status}, type={wo.order_type}",
                f"    - operations={len(wo.operations)}",
                f"    - total_charges=${total_charges:,.2f}",
                f"    - unbilled=${unbilled_charges:,.2f}",
                f"    - invoices={len(wo.invoices)}"
            ])

        prompt_parts.extend([
            "",
            f"DETECTED ISSUES ({len(issues)}):",
            ""
        ])

        for issue in issues:
            prompt_parts.extend([
                f"Issue ID: {issue.issue_id}",
                f"Title: {issue.title}",
                f"Severity: {issue.severity}",
                f"Recommended Action: {issue.recommended_action}",
                f"DockMaster Path: {issue.suggested_screen_path}",
                "Evidence:",
            ])
            for evidence in issue.evidence:
                prompt_parts.append(f"  - {evidence}")
            prompt_parts.append("")

        prompt_parts.append(
            "Generate human-friendly explanations for these issues as JSON."
        )

        return "\n".join(prompt_parts)

    def _fallback_explanation(self, scenario: Scenario, issues: List[Issue]) -> LLMResponse:
        from .models import LLMExplanation

        explanations = []
        for issue in issues:
            explanations.append(LLMExplanation(
                issue_id=issue.issue_id,
                what=issue.title,
                why_it_matters="This workflow gap may delay billing and impact cash flow.",
                next_steps=[issue.recommended_action],
                dockmaster_path=issue.suggested_screen_path,
                confidence="high"
            ))

        return LLMResponse(
            summary=f"Detected {len(issues)} workflow issue(s) in {scenario.scenario_id}. "
                    "(Using fallback explanation - LLM unavailable)",
            issues=explanations
        )

    def generate_daily_summary(self, all_issues: List[tuple], total_unbilled: float, work_orders_count: int) -> str:
        if not all_issues:
            return (
                "**All systems operational.** No critical workflow issues detected across active work orders. "
                "All estimates have corresponding work orders, and billing workflows are progressing normally."
            )

        issue_summary = {
            'billing_blocked': [],
            'unbilled': [],
            'estimate_no_wo': [],
            'cannot_close': [],
            'progress_billing': []
        }

        for wo_id, issue in all_issues:
            if 'billing_blocked' in issue.issue_id:
                issue_summary['billing_blocked'].append((wo_id, issue))
            elif 'not_billed' in issue.issue_id:
                issue_summary['unbilled'].append((wo_id, issue))
            elif 'no_wo' in issue.issue_id:
                issue_summary['estimate_no_wo'].append((wo_id, issue))
            elif 'cannot_close' in issue.issue_id:
                issue_summary['cannot_close'].append((wo_id, issue))
            elif 'progress_billing' in issue.issue_id:
                issue_summary['progress_billing'].append((wo_id, issue))

        prompt = f"""Generate a professional daily operations summary paragraph (2-3 sentences) for marina management.

Context:
- Total work orders: {work_orders_count}
- Total unbilled revenue: ${total_unbilled:,.2f}
- Issues detected: {len(all_issues)}

Issue breakdown:
- Billing blocked (missing required fields): {len(issue_summary['billing_blocked'])} work orders
- Completed work not billed: {len(issue_summary['unbilled'])} work orders
- Approved estimates without work orders: {len(issue_summary['estimate_no_wo'])} estimates
- Work orders that cannot close (unbilled ops): {len(issue_summary['cannot_close'])} work orders
- Progress billing with remaining charges: {len(issue_summary['progress_billing'])} work orders

Write a concise paragraph that:
1. Highlights the most critical revenue/workflow impacts
2. Mentions the dollar amount at risk
3. Provides context on what actions are needed
4. Maintains a professional, actionable tone

Return ONLY the paragraph text, no markdown formatting."""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert operational intelligence analyst for marina management software. Generate concise, actionable daily summaries."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_tokens=300
            )

            summary = response.choices[0].message.content.strip()
            return summary

        except Exception as e:
            print(f"Warning: LLM summary generation failed: {e}")
            # Fallback to simple summary
            return self._fallback_daily_summary(all_issues, total_unbilled, work_orders_count)

    def _fallback_daily_summary(self, all_issues: List[tuple], total_unbilled: float, work_orders_count: int) -> str:
        high_severity = len([i for _, i in all_issues if i.severity == 'high'])

        return (
            f"Today's operational intelligence scan identified **{len(all_issues)} workflow issues** across "
            f"{work_orders_count} active work orders, with **${total_unbilled:,.2f} in unbilled revenue**. "
            f"{high_severity} high-priority issues require immediate attention to prevent billing delays and "
            f"maintain cash flow. Key actions needed include completing missing required fields, generating "
            f"invoices for completed work, and creating work orders from approved estimates."
        )
