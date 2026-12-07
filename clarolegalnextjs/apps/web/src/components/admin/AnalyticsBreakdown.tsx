export function AnalyticsBreakdown({
  items,
  empty,
}: {
  items: readonly { key: string; count: number }[];
  empty: string;
}) {
  if (items.length === 0) {
    return <p className="analytics-breakdown-empty">{empty}</p>;
  }
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const denominator = total > 0 ? total : 1;
  return (
    <ul className="analytics-breakdown-list">
      {items.map(({ key, count }) => {
        const sharePct = Math.round((count / denominator) * 100);
        return (
          <li key={key} className="analytics-breakdown-row">
            <div className="analytics-breakdown-row__meta">
              <span className="analytics-breakdown-row__label" title={key}>
                {key}
              </span>
              <span className="analytics-breakdown-row__value">
                {count}
                <span className="analytics-breakdown-row__pct">{sharePct}%</span>
              </span>
            </div>
            <div
              className="analytics-breakdown-row__track"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={sharePct}
              aria-label={`${key}: ${sharePct}%`}
            >
              <span className="analytics-breakdown-row__bar" style={{ width: `${sharePct}%` }} />
            </div>
          </li>
        );
      })}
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