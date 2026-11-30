export function AnalyticsBreakdown({
  items,
  empty,
}: {
  items: readonly { key: string; count: number }[];
  empty: string;
}) {
  if (items.length === 0) {
    return (
      <p className="timeline-meta" style={{ margin: 0 }}>
        {empty}
      </p>
    );
  }
  return (
    <ul className="timeline-meta analytics-breakdown" style={{ margin: 0, paddingLeft: "1.1rem" }}>
      {items.map(({ key, count }) => (
        <li key={key}>
          {key}: <strong>{count}</strong>
        </li>
      ))}
    </ul>
  );
}

export function recordToItems(record: Record<string, number> | undefined): { key: string; count: number }[] {
  if (!record) return [];
  return Object.entries(record)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, count]) => ({ key, count }));
}

export function recordToItemsByCount(record: Record<string, number> | undefined): { key: string; count: number }[] {
  if (!record) return [];
  return Object.entries(record)
    .sort(([, a], [, b]) => b - a || 0)
    .map(([key, count]) => ({ key, count }));
}