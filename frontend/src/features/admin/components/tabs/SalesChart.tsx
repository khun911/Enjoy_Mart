"use client";

import React, { useState } from "react";
import { Table as TableIcon, BarChart3 } from "lucide-react";
import { Button, Table, formatMoney, td } from "../ui";
import type { Overview } from "../types";

type Day = Overview["salesByDay"][number];

const WIDTH = 720;
const HEIGHT = 240;
const MARGIN = { top: 12, right: 8, bottom: 28, left: 52 };
const BAR_COLOR = "#2563eb";
const BAR_COLOR_ACTIVE = "#1d4ed8";

const compact = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

// Dates arrive as YYYY-MM-DD in the store's time zone; format them without shifting.
const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "full", timeZone: "UTC" });

/** Round the top of the axis up to 1, 2 or 5 times a power of ten. */
function niceMax(value: number) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].find((s) => value / power <= s) ?? 10;
  return step * power;
}

/** A bar goes up from the baseline; only the top corners are rounded. */
function barPath(x: number, width: number, top: number, base: number) {
  const r = Math.min(4, width / 2, base - top);
  return `M${x},${base} V${top + r} a${r},${r} 0 0 1 ${r},${-r} H${x + width - r} a${r},${r} 0 0 1 ${r},${r} V${base} Z`;
}

/** One series, one colour. Hover or focus a day for its numbers; a table view is one click away. */
export default function SalesChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  const total = days.reduce((sum, day) => sum + day.sales, 0);
  const max = niceMax(Math.max(...days.map((d) => d.sales)));
  const innerWidth = WIDTH - MARGIN.left - MARGIN.right;
  const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;
  const base = MARGIN.top + innerHeight;
  const slot = innerWidth / days.length;
  const barWidth = Math.min(28, slot * 0.55);
  const ticks = [0, max / 2, max];
  const y = (value: number) => base - (value / max) * innerHeight;
  const column = (i: number) => MARGIN.left + slot * i + slot / 2;
  const hovered = active === null ? null : days[active];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-500">
          {formatMoney(total)} in orders over the last {days.length} days
        </p>
        <Button onClick={() => setShowTable((shown) => !shown)} aria-pressed={showTable}>
          {showTable ? <BarChart3 className="h-3.5 w-3.5" /> : <TableIcon className="h-3.5 w-3.5" />}
          {showTable ? "Show chart" : "Show table"}
        </Button>
      </div>

      {showTable ? (
        <Table head={["Day", "Orders", "Sales"]}>
          {days.map((day) => (
            <tr key={day.date}>
              <td className={td}>{longDate(day.date)}</td>
              <td className={td}>{day.orders}</td>
              <td className={`${td} font-bold`}>{formatMoney(day.sales)}</td>
            </tr>
          ))}
        </Table>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            role="img"
            aria-label={`Bar chart of daily sales for the last ${days.length} days. Total ${formatMoney(total)}. Use the table view for exact numbers.`}
            className="h-auto w-full"
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={MARGIN.left} x2={WIDTH - MARGIN.right} y1={y(tick)} y2={y(tick)} stroke="#e2e8f0" strokeWidth={1} />
                <text x={MARGIN.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-slate-500" fontSize={11}>
                  {compact.format(tick)}
                </text>
              </g>
            ))}

            {days.map((day, i) => (
              <g key={day.date}>
                {day.sales > 0 ? (
                  <path
                    d={barPath(column(i) - barWidth / 2, barWidth, y(day.sales), base)}
                    fill={active === i ? BAR_COLOR_ACTIVE : BAR_COLOR}
                  />
                ) : (
                  <rect x={column(i) - barWidth / 2} y={base - 2} width={barWidth} height={2} rx={1} fill="#cbd5e1" />
                )}
                {i % 2 === (days.length - 1) % 2 && (
                  <text x={column(i)} y={HEIGHT - 8} textAnchor="middle" className="fill-slate-500" fontSize={11}>
                    {shortDate(day.date)}
                  </text>
                )}
                {/* Wider than the bar, so it is easy to hit and to reach with the keyboard */}
                <rect
                  x={MARGIN.left + slot * i}
                  y={MARGIN.top}
                  width={slot}
                  height={innerHeight}
                  fill="transparent"
                  tabIndex={0}
                  role="img"
                  aria-label={`${longDate(day.date)}: ${formatMoney(day.sales)} from ${day.orders} orders`}
                  onMouseEnter={() => setActive(i)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  className="cursor-default outline-none focus-visible:stroke-blue-600"
                  strokeWidth={2}
                />
              </g>
            ))}
          </svg>

          {hovered && active !== null && (
            <div
              className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-xl bg-slate-900 px-3 py-2 text-xs text-white shadow-lg"
              style={{ left: `${(column(active) / WIDTH) * 100}%` }}
            >
              <div className="font-bold">{longDate(hovered.date)}</div>
              <div className="mt-0.5 text-slate-300">
                {formatMoney(hovered.sales)} · {hovered.orders} {hovered.orders === 1 ? "order" : "orders"}
              </div>
            </div>
          )}
          {total === 0 && (
            <p className="pointer-events-none absolute inset-x-0 top-1/3 text-center text-xs font-semibold text-slate-400">
              No orders in this period yet
            </p>
          )}
        </div>
      )}
    </div>
  );
}
