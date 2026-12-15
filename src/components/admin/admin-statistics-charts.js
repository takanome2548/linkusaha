
'use client';

import { useState } from 'react';

function formatNumber(value) {
  return new Intl.NumberFormat('id-ID').format(value || 0);
}

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

// Membuat kurva halus menggunakan cubic bezier
function createSmoothPath(points) {
  if (!points.length) return '';

  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const current = points[i];
    const next = points[i + 1];

    const controlX = (current.x + next.x) / 2;

    path += `
      C ${controlX} ${current.y},
        ${controlX} ${next.y},
        ${next.x} ${next.y}
    `;
  }

  return path;
}

function InteractiveChart({
  data = [],
  valueKey,
  maxValue,
  chartType,
  ariaLabel,
}) {
  const [activeIndex, setActiveIndex] = useState(null);

  const isRevenue = chartType === 'revenue';

  const chartWidth = 600;
  const chartHeight = 230;

  const left = isRevenue ? 55 : 45;
  const right = isRevenue ? 45 : 25;
  const top = 24;
  const bottom = 42;

  const availableWidth = chartWidth - left - right;
  const availableHeight = 145;

  const safeMaxValue = Math.max(Number(maxValue) || 0, 1);

  const points = data.map((item, index) => {
    const value = Math.max(Number(item[valueKey]) || 0, 0);

    const x =
      data.length <= 1
        ? chartWidth / 2
        : left + (index / (data.length - 1)) * availableWidth;

    const y =
      top +
      availableHeight -
      (value / safeMaxValue) * availableHeight;

    return { x, y };
  });

  const linePath = createSmoothPath(points);

  const baseline = top + availableHeight + 12;

  const areaPath = points.length
    ? `${linePath} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`
    : '';

  const activeItem =
    activeIndex !== null ? data[activeIndex] : null;

  const activePoint =
    activeIndex !== null ? points[activeIndex] : null;

  const tooltipLeft = activePoint
    ? Math.min(
        88,
        Math.max(12, (activePoint.x / chartWidth) * 100)
      )
    : 50;

  const tooltipTop = activePoint
    ? Math.max(5, (activePoint.y / chartHeight) * 100)
    : 0;

  const gradientId = isRevenue
    ? 'revenueMountainGradient'
    : 'visitorsMountainGradient';

  const lineColor = '#16845b';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        overflow: 'visible',
      }}
    >
      {/* TOOLTIP */}

      {activeItem && activePoint && (
        <div
          role="status"
          style={{
            position: 'absolute',
            zIndex: 5,
            left: `${tooltipLeft}%`,
            top: `${tooltipTop}%`,
            transform: 'translate(-50%, -115%)',
            minWidth: 145,
            maxWidth: 210,
            padding: '11px 14px',
            borderRadius: 11,
            background: '#172033',
            color: '#ffffff',
            boxShadow: '0 8px 25px rgba(15, 23, 42, 0.2)',
            pointerEvents: 'none',
            animation: 'adminChartTooltipIn 0.18s ease',
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: '#cbd5e1',
              marginBottom: 5,
            }}
          >
            {activeItem.label}
          </div>

          <strong
            style={{
              display: 'block',
              fontSize: 16,
              fontWeight: 750,
              lineHeight: 1.4,
              overflowWrap: 'anywhere',
            }}
          >
            {isRevenue
              ? formatRupiah(activeItem[valueKey])
              : `${formatNumber(activeItem[valueKey])} kunjungan`}
          </strong>

          <div
            style={{
              position: 'absolute',
              bottom: -5,
              left: '50%',
              width: 10,
              height: 10,
              background: '#172033',
              transform: 'translateX(-50%) rotate(45deg)',
            }}
          />
        </div>
      )}

      {/* MOUNTAIN AREA CHART */}

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        width="100%"
        role="img"
        aria-label={ariaLabel}
        style={{
          display: 'block',
          overflow: 'visible',
          touchAction: 'pan-y',
        }}
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="0"
            y2="1"
          >
            <stop
              offset="0%"
              stopColor={lineColor}
              stopOpacity="0.34"
            />

            <stop
              offset="65%"
              stopColor={lineColor}
              stopOpacity="0.12"
            />

            <stop
              offset="100%"
              stopColor={lineColor}
              stopOpacity="0.015"
            />
          </linearGradient>

          <linearGradient
            id={`${gradientId}Line`}
            x1="0"
            y1="0"
            x2="1"
            y2="0"
          >
            <stop offset="0%" stopColor="#16845b" />
            <stop offset="100%" stopColor="#35b987" />
          </linearGradient>
        </defs>

        {/* GRID */}

        {[0, 1, 2, 3].map((tick) => {
          const y = top + tick * 48;

          return (
            <line
              key={tick}
              x1={isRevenue ? 48 : 40}
              y1={y}
              x2={isRevenue ? 580 : 575}
              y2={y}
              stroke="var(--line)"
              strokeDasharray="4 5"
            />
          );
        })}

        {/* AREA GRADIENT */}

        {points.length > 1 && (
          <path
            d={areaPath}
            fill={`url(#${gradientId})`}
            style={{
              transition: 'opacity 0.2s ease',
            }}
          />
        )}

        {/* SMOOTH MOUNTAIN LINE */}

        {points.length > 1 && (
          <path
            d={linePath}
            fill="none"
            stroke={`url(#${gradientId}Line)`}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* DATA POINTS */}

        {data.map((item, index) => {
          const point = points[index];
          const isActive = activeIndex === index;

          return (
            <g
              key={`${item.label}-${index}`}
              style={{ cursor: 'pointer' }}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') {
                  setActiveIndex(index);
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') {
                  setActiveIndex(null);
                }
              }}
              onClick={() => {
                setActiveIndex((current) =>
                  current === index ? null : index
                );
              }}
              onFocus={() => setActiveIndex(index)}
              onBlur={() => setActiveIndex(null)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setActiveIndex((current) =>
                    current === index ? null : index
                  );
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={
                isRevenue
                  ? `${item.label}: ${formatRupiah(item[valueKey])}`
                  : `${item.label}: ${formatNumber(item[valueKey])} kunjungan`
              }
            >
              {/* TOUCH TARGET */}

              <circle
                cx={point.x}
                cy={point.y}
                r="17"
                fill="transparent"
              />

              {/* ACTIVE HALO */}

              {isActive && (
                <circle
                  cx={point.x}
                  cy={point.y}
                  r="13"
                  fill={lineColor}
                  opacity="0.13"
                />
              )}

              {/* DATA POINT */}

              <circle
                cx={point.x}
                cy={point.y}
                r={isActive ? 7 : 4.5}
                fill={lineColor}
                stroke="var(--panel, white)"
                strokeWidth="2.5"
                style={{
                  transition: 'r 0.2s ease',
                }}
              />

              {/* X LABEL */}

              <text
                x={point.x}
                y={isRevenue ? 202 : 198}
                textAnchor="middle"
                fontSize={isRevenue ? 12 : 11}
                fill="currentColor"
                fontWeight={isActive ? 700 : 400}
              >
                {isRevenue
                  ? item.label
                  : item.label.split(',')[0]}
              </text>
            </g>
          );
        })}

        {/* BASELINE */}

        <line
          x1={left}
          y1={baseline}
          x2={chartWidth - right}
          y2={baseline}
          stroke="var(--line)"
          strokeWidth="1"
        />
      </svg>

      <style jsx>{`
        @keyframes adminChartTooltipIn {
          from {
            opacity: 0;
            transform: translate(-50%, -105%);
          }

          to {
            opacity: 1;
            transform: translate(-50%, -115%);
          }
        }
      `}</style>
    </div>
  );
}

export function DailyVisitsChart({
  dailyAnalytics,
  maxDailyViews,
}) {
  return (
    <div>
      <h3 style={{ fontSize: 14, fontWeight: 700, margin: '0 0 5px' }}>
        Grafik Kunjungan Harian
      </h3>

      <p className="muted" style={{ fontSize: 11, margin: '0 0 15px' }}>
        Arahkan pointer atau sentuh titik grafik untuk melihat detail.
      </p>

      <InteractiveChart
        data={dailyAnalytics}
        valueKey="views"
        maxValue={maxDailyViews}
        chartType="visitors"
        ariaLabel="Grafik kunjungan website selama tujuh hari"
      />
    </div>
  );
}

export function RevenueChart({
  monthlyRevenue,
  maxRevenue,
  totalPendapatan,
}) {
  return (
    <div
      className="panel"
      style={{
        padding: 22,
        borderRadius: 16,
        minWidth: 0,
      }}
    >
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
          Pendapatan Platform
        </h2>

        <p className="muted" style={{ fontSize: 12, margin: '5px 0 0' }}>
          Tren pendapatan enam bulan terakhir.
        </p>
      </div>

      <RevenueChartContent
        monthlyRevenue={monthlyRevenue}
        maxRevenue={maxRevenue}
      />

      <div
        style={{
          marginTop: 12,
          paddingTop: 16,
          borderTop: '1px solid var(--line)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <span className="muted" style={{ fontSize: 12 }}>
          Total pendapatan tercatat
        </span>

        <strong style={{ fontSize: 15, color: '#16a34a' }}>
          {formatRupiah(totalPendapatan)}
        </strong>
      </div>
    </div>
  );
}

function RevenueChartContent({ monthlyRevenue, maxRevenue }) {
  return (
    <InteractiveChart
      data={monthlyRevenue}
      valueKey="revenue"
      maxValue={maxRevenue}
      chartType="revenue"
      ariaLabel="Grafik pendapatan enam bulan terakhir"
    />
  );
}
