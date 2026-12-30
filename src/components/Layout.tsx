import { AppShell, Group, Title, Text, Anchor } from '@mantine/core';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <AppShell header={{ height: 60 }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Anchor component={Link} to="/" underline="never" c="inherit">
            <Title order={3}>
              <Text component="span" c="red.6" fw={800} inherit>
                PDF
              </Text>
              <Text component="span" fw={800} inherit>
                25
              </Text>
            </Title>
          </Anchor>
          <Text size="sm" c="dimmed" visibleFrom="sm">
            Tutto nel browser — nessun file lascia il tuo computer
          </Text>
        </Group>
      </AppShell.Header>
      <AppShell.Main style={{ backgroundColor: '#FAFAFA', minHeight: '100vh' }}>
        {children}
      </AppShell.Main>
    </AppShell>
  );
}
