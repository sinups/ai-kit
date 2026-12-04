import React, { useId, useState } from 'react';
import { Button, Paper, Stack, Text } from '@mantine/core';
import { NARROW_WIDTH, WidthFrame } from '../../_stories/WidthFrame';
import { Unfold } from './Unfold';

export default { title: 'Primitives/Unfold' };

export function Usage() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <WidthFrame width={NARROW_WIDTH}>
      <Paper withBorder p="sm">
        <Stack gap={0}>
          <Button
            variant="default"
            size="xs"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? 'Hide details' : 'Show details'}
          </Button>
          <Unfold open={open} id={id}>
            <Stack gap="xs" pt="sm">
              <Text size="sm">The body grows to the height of its content.</Text>
              <Button size="xs" variant="light">
                A button inside is reachable only while open
              </Button>
            </Stack>
          </Unfold>
        </Stack>
      </Paper>
    </WidthFrame>
  );
}
