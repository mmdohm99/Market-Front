import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Table2, LineChart } from "lucide-react";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

/*
 * Hand-rolled SVG charts (no chart library = ~0 KB added to the bundle).
 * Colors come from --series-1 / --series-2 in theme.css, which were checked
 * with the dataviz palette validator against the card surface in light & dark.
 * Rules followed: one y-axis, 2px lines, recessive grid, crosshair tooltip that
 * lists every series, legend for 2+ series, and a table view for every chart.
 */

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

function niceMax(value) {
  if (value <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(value));
  const n = value / exp;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
  return step * exp;
}

function ChartToggle({ showTable, onToggle }) {
  const { t } = useT();
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      {showTable ? <LineChart className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />}
      {showTable ? t("common.chart") : t("common.table")}
    </button>
  );
}

export function Legend({ series }) {
  if (series.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
      {series.map((s) => (
        <span key={s.key} className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded-full" style={{ background: s.color }} aria-hidden />
          {s.label}
        </span>
      ))}
    </div>
  );
}

/**
 * Time-series line/area chart.
 * data: [{ date, ...values }]   series: [{ key, label, color, format }]
 */
export function TrendChart({ data = [], series, height = 260, formatX = (d) => d, area = true, title }) {
  const { t, dir } = useT();
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);
  const gradientId = useId().replace(/:/g, "");

  const pad = { top: 16, right: 12, bottom: 28, left: 52 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const max = useMemo(
    () => niceMax(Math.max(0, ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)))),
    [data, series],
  );
  const x = (i) => pad.left + (data.length <= 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
  const y = (v) => pad.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const fmtY = series[0]?.formatAxis || series[0]?.format || ((v) => v);

  const paths = series.map((s) => {
    const points = data.map((d, i) => [x(i), y(Number(d[s.key]) || 0)]);
    const line = points.map(([px, py], i) => `${i ? "L" : "M"}${px.toFixed(1)},${py.toFixed(1)}`).join("");
    const fill = points.length ? `${line}L${points.at(-1)[0]},${pad.top + innerH}L${points[0][0]},${pad.top + innerH}Z` : "";
    return { ...s, line, fill };
  });

  // Show ~6 x labels max so they never collide.
  const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(innerW / 90))));

  const onMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * width;
    const i = Math.round(((px - pad.left) / innerW) * (data.length - 1));
    setHover(Math.min(data.length - 1, Math.max(0, i)));
  };
  const onKey = (event) => {
    if (event.key === "ArrowRight") setHover((h) => Math.min(data.length - 1, (h ?? -1) + 1));
    if (event.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? data.length) - 1));
  };

  const hovered = hover !== null ? data[hover] : null;
  const tooltipLeft = hover !== null ? Math.min(Math.max(x(hover), 90), width - 90) : 0;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <Legend series={series} />
        <span className="ms-auto"><ChartToggle showTable={showTable} onToggle={() => setShowTable((v) => !v)} /></span>
      </div>

      {showTable ? (
        <div className="max-h-[320px] overflow-auto rounded-2xl bg-background/50 shadow-clay-inset">
          <table className="w-full text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-card text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2 text-start">{t("common.date")}</th>
                {series.map((s) => <th key={s.key} className="px-4 py-2 text-end">{s.label}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.date} className="border-t border-border/50">
                  <td className="px-4 py-2">{formatX(d.date)}</td>
                  {series.map((s) => <td key={s.key} className="px-4 py-2 text-end tabular-nums">{(s.format || String)(d[s.key] || 0)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        // Plot stays left-to-right (time reads the same in every language); text around it follows the page.
        <div ref={ref} dir="ltr" className="relative">
          <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label={title}
            className="block touch-pan-y outline-none"
            tabIndex={0}
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
            onKeyDown={onKey}
            onBlur={() => setHover(null)}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={series[0]?.color} stopOpacity="0.28" />
                <stop offset="100%" stopColor={series[0]?.color} stopOpacity="0" />
              </linearGradient>
            </defs>

            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="hsl(var(--chart-grid))" strokeDasharray={t === 0 ? undefined : "3 5"} />
                <text x={pad.left - 10} y={y(t)} dy="0.32em" textAnchor="end" className="fill-muted-foreground text-[11px] tabular-nums">
                  {fmtY(t)}
                </text>
              </g>
            ))}

            {data.map((d, i) =>
              i % labelEvery === 0 || i === data.length - 1 ? (
                <text key={d.date} x={x(i)} y={height - 8} textAnchor={i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"} className="fill-muted-foreground text-[11px]">
                  {formatX(d.date)}
                </text>
              ) : null,
            )}

            {area && series.length === 1 && paths[0]?.fill && <path d={paths[0].fill} fill={`url(#${gradientId})`} />}
            {paths.map((p) => (
              <path key={p.key} d={p.line} fill="none" stroke={p.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            ))}

            {hovered && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + innerH} stroke="hsl(var(--muted-foreground))" strokeOpacity="0.5" />
                {series.map((s) => (
                  <circle key={s.key} cx={x(hover)} cy={y(Number(hovered[s.key]) || 0)} r="5" fill={s.color} stroke="hsl(var(--card))" strokeWidth="2" />
                ))}
              </g>
            )}
          </svg>

          {hovered && (
            <div
              className="pointer-events-none absolute top-0 z-10 min-w-36 -translate-x-1/2 rounded-2xl bg-popover p-3 text-xs shadow-clay-sm"
              style={{ left: tooltipLeft }}
              dir={dir}
              role="status"
            >
              <p className="mb-1.5 font-semibold text-muted-foreground">{formatX(hovered.date, true)}</p>
              {series.map((s) => (
                <p key={s.key} className="flex items-center gap-2">
                  <span className="h-0.5 w-3 rounded-full" style={{ background: s.color }} aria-hidden />
                  <span className="font-bold tabular-nums text-foreground">{(s.format || String)(hovered[s.key] || 0)}</span>
                  <span className="text-muted-foreground">{s.label}</span>
                </p>
              ))}
              {hovered.extra && <p className="mt-1 text-muted-foreground">{hovered.extra}</p>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Horizontal bar list for ranked categories (top products, statuses, devices…).
 * One hue, values printed at the end of every row, so no tooltip is required.
 * items: [{ label, value, sub?, icon? }]
 */
export function BarList({ items = [], format = (v) => v, emptyText, color = "var(--series-1)" }) {
  const { t } = useT();
  const max = Math.max(1, ...items.map((i) => Number(i.value) || 0));
  if (!items.length) return <p className="py-8 text-center text-sm text-muted-foreground">{emptyText || t("common.noData")}</p>;
  return (
    <ul className="space-y-3.5">
      {items.map((item) => {
        const pct = Math.max(2, ((Number(item.value) || 0) / max) * 100);
        return (
          <li key={item.key || item.label} className="group">
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                {item.icon}
                <span className="truncate font-medium">{item.label}</span>
                {item.sub && <span className="hidden truncate text-xs text-muted-foreground sm:inline">{item.sub}</span>}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{format(item.value)}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-input shadow-clay-inset">
              <div
                className={cn("h-full rounded-full transition-[width] duration-700 group-hover:brightness-110")}
                style={{ width: `${pct}%`, background: color }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function ChartCard({ title, description, action, children, className }) {
  return (
    <section className={cn("clay p-5 sm:p-6", className)}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          {description && <p className="text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
