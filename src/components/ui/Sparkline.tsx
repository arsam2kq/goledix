"use client";

import { useId, useMemo } from "react";

type SparklineProps = {
  values: number[];
  className?: string;
  positive?: boolean;
  height?: number;
  width?: number;
  strokeWidth?: number;
  fill?: boolean;
};

export function Sparkline({
  values,
  className,
  positive = true,
  height = 56,
  width = 220,
  strokeWidth = 1.8,
  fill = true,
}: SparklineProps) {
  const gradientId = useId().replace(/:/g, "");

  const { line, area } = useMemo(() => {
    if (!values.length) return { line: "", area: "" };
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const step = width / Math.max(1, values.length - 1);
    const points = values.map((value, index) => {
      const x = index * step;
      const y = height - ((value - min) / span) * (height - 6) - 3;
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    });
    const linePath = `M${points.join(" L")}`;
    const areaPath = `${linePath} L${width},${height} L0,${height} Z`;
    return { line: linePath, area: areaPath };
  }, [height, values, width]);

  const stroke = positive ? "#e8cd87" : "#9fb4d8";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={stroke} stopOpacity={positive ? 0.34 : 0.24} />
          <stop offset="100%" stopColor={stroke} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill ? <path d={area} fill={`url(#${gradientId})`} /> : null}
      <path
        d={line}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
