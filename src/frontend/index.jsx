import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Badge,
  Button,
  Heading,
  Inline,
  SectionMessage,
  Spinner,
  Stack,
  Text,
  useProductContext
} from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const context = useProductContext();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await invoke('getIssueIntel', {
        issueKey: context?.extension?.issue?.key
      });
      if (!result?.ok) setError(result?.message || 'Unable to analyze this work item.');
      else setData(result);
    } catch (e) {
      setError(e?.message || 'Unable to load issue intelligence.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (context) load();
  }, [context?.extension?.issue?.key]);

  if (loading) return <Stack space="space.200"><Spinner /><Text>Reading Jira issue signals…</Text></Stack>;
  if (error) return <SectionMessage appearance="warning"><Text>{error}</Text></SectionMessage>;
  if (!data) return <Text>No issue data available.</Text>;

  const appearance = data.riskScore >= 65 ? 'danger' : data.riskScore >= 40 ? 'warning' : 'success';

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Inline alignBlock="center" spread="true">
          <Heading size="large">INTENTRA</Heading>
          <Badge appearance="discovery">ISSUE INTELLIGENCE</Badge>
        </Inline>
        <Text>{data.issueKey} · {data.summary}</Text>
      </Stack>
      <SectionMessage appearance="info">
        <Text>Rule-based issue checks. INTENTRA highlights observable delivery signals; it does not claim to forecast outcomes or take actions automatically.</Text>
      </SectionMessage>
      <Inline alignBlock="center" spread="true">
        <Stack space="space.050">
          <Text weight="bold">Signal score</Text>
          <Heading size="xxlarge">{data.riskScore}/100</Heading>
        </Stack>
        <Badge appearance={appearance}>{data.riskScore >= 65 ? 'Elevated signals' : data.riskScore >= 40 ? 'Review signals' : 'Low detected signals'}</Badge>
      </Inline>
      <Stack space="space.100">
        <Text>**Issue context**</Text>
        <Text>Status: {data.status}</Text>
        <Text>Priority: {data.priority}</Text>
        <Text>Assignee: {data.assignee}</Text>
        <Text>Due date: {data.dueDate}</Text>
      </Stack>
      <Heading size="medium">Detected signals</Heading>
      {data.signals.map((signal, index) => (
        <SectionMessage key={index} appearance={signal.level === 'High' ? 'error' : signal.level === 'Medium' ? 'warning' : 'success'}>
          <Stack space="space.050">
            <Inline alignBlock="center" space="space.100">
              <Badge appearance={signal.level === 'High' ? 'danger' : signal.level === 'Medium' ? 'warning' : 'success'}>{signal.level}</Badge>
              <Text weight="bold">{signal.title}</Text>
            </Inline>
            <Text>{signal.detail}</Text>
          </Stack>
        </SectionMessage>
      ))}
      <Inline>
        <Button appearance="primary" onClick={load}>Refresh analysis</Button>
      </Inline>
      <Text size="small" color="color.text.subtle">{data.method}</Text>
    </Stack>
  );
};

ForgeReconciler.render(<App />);
