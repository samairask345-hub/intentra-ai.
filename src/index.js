import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getIssueIntel', async ({ payload, context }) => {
  const issueKey = payload?.issueKey || context?.extension?.issue?.key;
  if (!issueKey) {
    return { ok: false, message: 'Open this panel from a Jira work item to analyze it.' };
  }

  const response = await api.asUser().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,status,priority,assignee,duedate,created,updated,issuetype,labels`,
    { headers: { Accept: 'application/json' } }
  );

  if (!response.ok) {
    return { ok: false, message: `Jira returned ${response.status}. Check that you can view this issue and approve the requested read permission.` };
  }

  const issue = await response.json();
  const fields = issue.fields || {};
  const priority = (fields.priority?.name || 'Medium').toLowerCase();
  const status = (fields.status?.name || 'Unknown').toLowerCase();
  const labels = fields.labels || [];
  const signals = [];

  if (priority.includes('highest') || priority.includes('blocker') || priority.includes('critical')) {
    signals.push({ level: 'High', title: 'High-priority work item', detail: `Priority is ${fields.priority?.name}. Confirm ownership and next action.` });
  }
  if (status.includes('block') || labels.some(x => /blocked|dependency|at-risk/i.test(x))) {
    signals.push({ level: 'High', title: 'Potential delivery blocker', detail: 'Status or labels indicate a blocker/dependency signal. Review the dependency and escalation path.' });
  }
  if (!fields.assignee) {
    signals.push({ level: 'Medium', title: 'No assignee', detail: 'This work item has no assigned owner. Assign an accountable owner to reduce coordination risk.' });
  }
  if (fields.duedate) {
    const due = new Date(fields.duedate + 'T23:59:59Z');
    const now = new Date();
    if (due < now && !status.includes('done') && !status.includes('closed') && !status.includes('resolved')) {
      signals.push({ level: 'High', title: 'Due date has passed', detail: `Due date was ${fields.duedate}; confirm whether the target needs to be reset or escalated.` });
    }
  }
  if (!signals.length) {
    signals.push({ level: 'Low', title: 'No obvious rule-based risk flags', detail: 'The available issue fields did not trigger the current checks. This is not a guarantee that the work item is risk-free.' });
  }

  const score = Math.min(95, 20 + signals.reduce((sum, s) => sum + (s.level === 'High' ? 30 : s.level === 'Medium' ? 15 : 0), 0));
  return {
    ok: true,
    issueKey,
    summary: fields.summary || 'Untitled issue',
    status: fields.status?.name || 'Unknown',
    priority: fields.priority?.name || 'Unspecified',
    assignee: fields.assignee?.displayName || 'Unassigned',
    dueDate: fields.duedate || 'Not set',
    riskScore: score,
    signals,
    method: 'Rule-based checks on Jira issue fields. Not a trained predictive model.'
  };
});

export const handler = resolver.getDefinitions();
