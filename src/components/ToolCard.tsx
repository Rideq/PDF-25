import { Card, Text, Group, ThemeIcon } from '@mantine/core';
import { Link } from 'react-router-dom';
import type { ToolMeta } from '../lib/tools';

export function ToolCard({ slug, name, description, icon: Icon }: ToolMeta) {
  return (
    <Card
      component={Link}
      to={`/${slug}`}
      withBorder
      padding="lg"
      radius="md"
      style={{ textDecoration: 'none', color: 'inherit', height: '100%' }}
    >
      <Group gap="sm" mb="xs">
        <ThemeIcon size="lg" variant="light" color="red">
          <Icon size={22} />
        </ThemeIcon>
        <Text fw={600}>{name}</Text>
      </Group>
      <Text size="sm" c="dimmed">
        {description}
      </Text>
    </Card>
  );
}
