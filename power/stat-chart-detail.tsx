import type { ReactNode } from "react";
import { Box } from "gloomberb/ui";
import { PaneStatusBody, StatGrid, statGridRows, type StatItem } from "gloomberb/components";

export interface StatChartDetailProps {
  items: StatItem[];
  width: number;
  height: number;
  empty: boolean;
  emptySubject: string;
  emptyTitle: string;
  renderChart: (height: number) => ReactNode;
}

export function StatChartDetail({ items, width, height, empty, emptySubject, emptyTitle, renderChart }: StatChartDetailProps) {
  return (
    <Box flexDirection="column" width={width} height={height}>
      <StatGrid items={items} width={width} maxLines={height - 3} />
      <PaneStatusBody empty={empty} subject={emptySubject} emptyTitle={emptyTitle}>
        {renderChart(Math.max(3, height - statGridRows(items, width, undefined, { maxLines: height - 3 })))}
      </PaneStatusBody>
    </Box>
  );
}
