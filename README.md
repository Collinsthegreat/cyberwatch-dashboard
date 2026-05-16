# CyberWatch — Real-Time Security Analytics Dashboard

## Setup Instructions

```bash
npm install
npm run dev
npm run build
```

CyberWatch is a Vue 3, TypeScript, Pinia, Tailwind CSS, and ECharts dashboard for real-time cybersecurity monitoring. The app runs on Vite and uses `vue-echarts` with tree-shaken ECharts modules only.

## Architecture Explanation

Component tree:

```text
App
├── DashboardHeader
├── StreamControls
├── ErrorState
├── KPIRow
│   └── MetricCard × 4
├── ChartsGrid
│   ├── LineChart
│   ├── BarChart / Radar toggle
│   ├── AreaChart
│   └── BarChart(mode="radar")
└── ActivityFeed
    └── EmptyState
```

Data flow:

```mermaid
flowchart LR
  Generator["Mock stream generator"] --> Validators["Payload validators"]
  Validators --> StreamStore["Pinia stream store"]
  StreamStore --> KPIs["KPI computed values"]
  StreamStore --> Charts["Chart props"]
  StreamStore --> Feed["Activity feed props"]
  SettingsStore["Pinia settings store"] --> Theme["CSS theme tokens"]
  Theme --> Charts
  StreamStore --> Alerts["Pinia alert store"]
  Alerts --> Toast["Critical event toast"]
```

## State Management Strategy

Pinia owns centralized state because streaming dashboards need one reliable source for live data, controls, filters, and UI mode. `streamStore` stores capped event and metric arrays, stream status, pause state, time range, and threat filters. It exposes computed selectors for filtered events, filtered metrics, threat distribution, and KPI values so components do not duplicate filtering rules.

`settingsStore` owns dark/light theme persistence, the threat chart view mode, and applies `data-theme` to the document root. `alertStore` owns critical-event notifications. Actions mutate state; computed values derive display-ready slices without extra watchers.

## Rendering Optimization Decisions

- LTTB downsampling is enabled on all time-series charts with `sampling: 'lttb'`.
- Dataset caps prevent unbounded memory growth: 500 security events and 300 metric snapshots.
- Chart axis maximum recalculation is throttled to 500ms with `useThrottle`.
- Line and area charts use `symbol: 'none'` to avoid rendering thousands of point markers.
- ECharts imports are tree-shaken per chart; the full bundle is never imported.
- Chart options are computed values, and charts receive data through props instead of reading stores directly.
- `autoresize` is enabled on every `v-chart` instance for responsive layouts.
- The activity feed renders a capped 50-row viewport with sticky headers and scroll containment.
- The threat distribution can be switched between split, bar-only, and radar-only modes without changing the underlying data selectors.

## Data Streaming Approach

`useDataStream` simulates two live feeds: security events every 800ms and metric snapshots every 1000ms. Event ticks generate one to three validated events, and metric ticks use the previous snapshot for smooth request-per-second movement. Pause mode stops state updates without tearing down the dashboard. Stream errors are caught, logged as warnings, and retried with exponential backoff at 1s, 2s, 4s, and 8s.

## Trade-offs Made

- Mock vs real WebSocket: a mock generator keeps the project self-contained while preserving WebSocket-style lifecycle concerns such as validation, pause/resume, reconnect, and cleanup.
- ECharts vs D3 vs Chart.js: ECharts provides production monitoring features, built-in tooltip/legend interactions, strong time-series support, and efficient Canvas rendering with less custom chart code than D3.
- Memory cap trade-offs: fixed caps protect runtime memory and render performance, while very long historical analysis would require server-side aggregation or paged storage in a real product.
