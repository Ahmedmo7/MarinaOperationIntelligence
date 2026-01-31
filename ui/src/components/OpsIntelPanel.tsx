import { AlertTriangle, ChevronDown, ChevronUp, X, Clock, BookOpen, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Issue, Nudge } from '../api/types';
import { api } from '../api/endpoints';
import Badge from './Badge';

interface OpsIntelPanelProps {
  issues: Issue[];
  nudges: Nudge[];
  workOrderId?: string;
}

export default function OpsIntelPanel({ issues, nudges, workOrderId }: OpsIntelPanelProps) {
  const queryClient = useQueryClient();

  if (issues.length === 0 && nudges.length === 0) {
    return (
      <div className="w-96 bg-white border-l border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">Operational Intelligence</h3>
        <div className="text-center py-8 text-gray-500">
          <AlertTriangle className="w-12 h-12 mx-auto mb-2 text-gray-400" />
          <p>No issues detected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-96 bg-white border-l border-gray-200 p-6 overflow-y-auto">
      <h3 className="text-lg font-semibold mb-2">Operational Intelligence</h3>
      <p className="text-sm text-gray-600 mb-4">
        {issues.length + nudges.length} item(s) detected
      </p>

      <div className="space-y-4">
        {nudges.map((nudge) => (
          <NudgeCard key={nudge.id} nudge={nudge} workOrderId={workOrderId} />
        ))}
        {issues.map((issue) => (
          <IssueCard key={issue.issueId} issue={issue} />
        ))}
      </div>
    </div>
  );
}

function NudgeCard({ nudge, workOrderId }: { nudge: Nudge; workOrderId?: string }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const [showHowToFix, setShowHowToFix] = useState(false);
  const queryClient = useQueryClient();

  const dismissMutation = useMutation({
    mutationFn: () => api.dismissNudge(nudge.id),
    onSuccess: () => {
      if (workOrderId) {
        queryClient.invalidateQueries({ queryKey: ['work-order', workOrderId] });
      }
    },
  });

  const snoozeMutation = useMutation({
    mutationFn: () => api.snoozeNudge(nudge.id),
    onSuccess: () => {
      if (workOrderId) {
        queryClient.invalidateQueries({ queryKey: ['work-order', workOrderId] });
      }
    },
  });

  return (
    <div
      className={`border-l-4 rounded-md p-4 ${
        nudge.severity === 'high'
          ? 'border-red-500 bg-red-50'
          : nudge.severity === 'medium'
          ? 'border-yellow-500 bg-yellow-50'
          : 'border-blue-500 bg-blue-50'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <Badge severity={nudge.severity}>{nudge.severity.toUpperCase()}</Badge>
        <div className="flex gap-1">
          {nudge.snoozable && (
            <button
              onClick={() => snoozeMutation.mutate()}
              disabled={snoozeMutation.isPending}
              className="p-1 hover:bg-white/50 rounded"
              title="Snooze for 5 minutes"
            >
              <Clock className="w-4 h-4 text-gray-600" />
            </button>
          )}
          {nudge.dismissable && (
            <button
              onClick={() => dismissMutation.mutate()}
              disabled={dismissMutation.isPending}
              className="p-1 hover:bg-white/50 rounded"
              title="Dismiss"
            >
              <X className="w-4 h-4 text-gray-600" />
            </button>
          )}
        </div>
      </div>

      <h4 className="font-semibold text-sm mb-2">{nudge.shortTitle}</h4>
      <p className="text-sm text-gray-700 mb-2">{nudge.message}</p>
      <p className="text-sm text-gray-600 mb-3 italic">{nudge.whyItMatters}</p>

      <div className="mb-3 p-2 bg-white/50 rounded border border-gray-200">
        <p className="text-xs text-gray-600 font-medium mb-1">Suggested Path:</p>
        <p className="text-xs text-gray-700">{nudge.suggestedPath}</p>
      </div>

      {nudge.primaryAction && (
        <a
          href={nudge.primaryAction.route}
          className="block w-full px-3 py-2 text-sm font-medium text-center text-white bg-primary hover:bg-primary/90 rounded-md transition-colors mb-2"
        >
          {nudge.primaryAction.label}
        </a>
      )}

      {/* How to Fix Section */}
      <button
        onClick={() => setShowHowToFix(!showHowToFix)}
        className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 mb-2"
      >
        {showHowToFix ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        <BookOpen className="w-3 h-3" />
        Resolution Steps
      </button>

      {showHowToFix && (
        <div className="mt-2 mb-3 p-3 bg-white/50 rounded border border-gray-200">
          <ol className="list-decimal list-inside space-y-1.5 text-xs text-gray-700 mb-3">
            {nudge.howToFix.map((step, idx) => (
              <li key={idx} className="leading-relaxed">{step}</li>
            ))}
          </ol>
          <a
            href={nudge.documentationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
          >
            <ExternalLink className="w-3 h-3" />
            View Full Documentation
          </a>
        </div>
      )}

      <button
        onClick={() => setShowEvidence(!showEvidence)}
        className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-800"
      >
        {showEvidence ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        Show Evidence
      </button>

      {showEvidence && (
        <ul className="mt-2 space-y-1 text-xs text-gray-600">
          {nudge.evidence.map((ev, idx) => (
            <li key={idx}>• {ev}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function IssueCard({ issue }: { issue: Issue }) {
  const [showEvidence, setShowEvidence] = useState(false);
  const [showNextSteps, setShowNextSteps] = useState(false);

  return (
    <div
      className={`border-l-4 rounded-md p-4 ${
        issue.severity === 'high'
          ? 'border-red-500 bg-red-50'
          : issue.severity === 'medium'
          ? 'border-yellow-500 bg-yellow-50'
          : 'border-blue-500 bg-blue-50'
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <Badge severity={issue.severity}>{issue.severity.toUpperCase()}</Badge>
      </div>

      <h4 className="font-semibold text-sm mb-2">
        {issue.what.substring(0, 100)}
        {issue.what.length > 100 ? '...' : ''}
      </h4>

      <p className="text-sm text-gray-700 mb-3">
        {issue.whyItMatters.substring(0, 120)}
        {issue.whyItMatters.length > 120 ? '...' : ''}
      </p>

      <button
        onClick={() => setShowNextSteps(!showNextSteps)}
        className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800 mb-2"
      >
        {showNextSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        Next Steps
      </button>

      {showNextSteps && (
        <ol className="list-decimal list-inside text-sm text-gray-700 mb-3 space-y-1">
          {issue.nextSteps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
      )}

      <div className="mb-3 p-2 bg-white/50 rounded border border-gray-200">
        <p className="text-xs text-gray-600 mb-1 font-medium">Suggested Path:</p>
        <p className="text-xs text-gray-700 mb-2">{issue.dockmasterPath}</p>
        <a
          href="https://docs.example.com/service-management/workflows"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 font-medium"
        >
          <ExternalLink className="w-3 h-3" />
          View Documentation
        </a>
      </div>

      <button
        onClick={() => setShowEvidence(!showEvidence)}
        className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-800"
      >
        {showEvidence ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        Show Evidence
      </button>

      {showEvidence && (
        <ul className="mt-2 space-y-1 text-xs text-gray-600">
          {issue.evidence.map((ev, idx) => (
            <li key={idx}>• {ev}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
