import React from 'react';
import { Paper, Stack, Text } from '@mantine/core';
import { AiKitProvider } from '../theme/AiKitProvider';
import { CitedText } from './CitedText/CitedText';
import { CACHING_SOURCES, CACHING_TEXT, OFFSITE_SEGMENTS, OFFSITE_SOURCES } from './fixtures';
import { SourceList } from './SourceList/SourceList';

export default { title: 'Messages/Sources' };

type LookArgs = { look: 'default' | 'modern'; width: number };

export function Answer({ look, width }: LookArgs) {
  return (
    <AiKitProvider look={look}>
      <Paper withBorder p="lg" m="lg" maw={width} data-testid="answer">
        <Stack gap="md">
          <Text fw={500}>Where should we hold the team offsite in Lisbon?</Text>
          <CitedText
            sources={OFFSITE_SOURCES}
            segments={OFFSITE_SEGMENTS}
            display="name"
            sourcesPosition="top"
            sourcesLayout="row"
          />
        </Stack>
      </Paper>
    </AiKitProvider>
  );
}
Answer.args = { look: 'default', width: 640 };

export function Cited({ look, width }: LookArgs) {
  return (
    <AiKitProvider look={look}>
      <Paper withBorder p="lg" m="lg" maw={width} data-testid="cited">
        <CitedText sources={CACHING_SOURCES} text={CACHING_TEXT} withSummary pagesRead={12} />
      </Paper>
    </AiKitProvider>
  );
}
Cited.args = { look: 'default', width: 460 };

export function States({ look, width }: LookArgs) {
  return (
    <AiKitProvider look={look}>
      <Paper withBorder p="lg" m="lg" maw={width} data-testid="states">
        <Stack gap="lg">
          <SourceList sources={[]} loading />
          <SourceList sources={[]} />
          <SourceList sources={OFFSITE_SOURCES} error="Search failed. Try again in a minute." />
          <SourceList sources={OFFSITE_SOURCES} layout="list" withSummary pagesRead={24} />
        </Stack>
      </Paper>
    </AiKitProvider>
  );
}
States.args = { look: 'default', width: 640 };
