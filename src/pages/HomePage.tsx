import { Container, Title, Text, SimpleGrid, Stack } from '@mantine/core';
import { TOOLS, type ToolMeta } from '../lib/tools';
import { ToolCard } from '../components/ToolCard';

function groupByCategory(tools: ToolMeta[]): Record<string, ToolMeta[]> {
  const groups: Record<string, ToolMeta[]> = {};
  for (const tool of tools) {
    (groups[tool.category] ??= []).push(tool);
  }
  return groups;
}

export function HomePage() {
  const groups = groupByCategory(TOOLS);

  return (
    <Container size="lg" py="xl">
      <Stack gap="xl">
        <div>
          <Title order={1}>Strumenti PDF gratuiti</Title>
          <Text c="dimmed" mt="xs">
            Unisci, dividi, ruota, converti e comprimi i tuoi PDF — tutto avviene nel browser,
            nessun file viene caricato su un server.
          </Text>
        </div>

        {Object.entries(groups).map(([category, tools]) => (
          <div key={category}>
            <Title order={3} mb="md">
              {category}
            </Title>
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
              {tools.map((tool) => (
                <ToolCard key={tool.slug} {...tool} />
              ))}
            </SimpleGrid>
          </div>
        ))}
      </Stack>
    </Container>
  );
}
