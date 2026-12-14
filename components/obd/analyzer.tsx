'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfirmation } from '../use-confirmation';
import { reveal } from '../reveal';
import { LogWorkerClient } from '../../lib/obd/worker-client';
import ObdWorker from '../../lib/obd/worker?worker';
import { demoCsv } from '../../lib/obd/demo';
import type { LogInfo, Reading, SignalInfo, Trace } from '../../lib/obd/types';
import ImportPreview from './import-preview';
import DriveAnalysis, { type NotebookAnalysisContext } from './drive-analysis';
import ObservationNotebook from './observation-notebook';
import type { AnalysisEvidenceInput } from '../../lib/notebook/evidence';
import AnalyzerGuide from './analyzer-guide';
import { ShareToolButton } from './share-tool-button';
import type { Segment } from '../../lib/obd/drive';
import type { ImportPreview as Preview } from '../../lib/obd/mapping';
import type { MappingConfig } from '../../lib/obd/mapping-types';

const compactSignal = (s: SignalInfo, run: 'A' | 'B') => ({
  id: s.id, label: s.originalName, run, ...(s.identity ? { identity: s.identity } : {}), ...(s.unit ? { unit: s.unit } : {}),
});
const colors = ['#ec424a', '#5baaff', '#f3bc5b', '#52d6b1', '#bc99ff', '#ed98c8'];
const number = (n: number | null | undefined) => n == null ? '—' : n.toLocaleString('en', { maximumFractionDigits: 2 });
const clock = (n: number) => {
  const precision = Math.abs(n * 10 - Math.round(n * 10)) < 1e-6 ? 1 : 3;
  const rounded = Math.round(n * 10 ** precision) / 10 ** precision;
  return `${Math.floor(rounded / 60).toString().padStart(2, '0')}:${(rounded % 60).toFixed(precision).padStart(precision + 3, '0')}`;
};

function Chart({ signal, data, reading, color, range, cursor, onInspect }: { signal: SignalInfo; data?: Trace; reading?: Reading; color: string; range: [number, number]; cursor: number; onInspect: (time: number) => void }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [width, setWidth] = useState(600);
  useEffect(() => {
    const element = svgRef.current;
    if (!element) return;
    const observer = new ResizeObserver(entries => setWidth(Math.max(280, entries[0].contentRect.width)));
    observer.observe(element); return () => observer.disconnect();
  }, []);
  const left = 50, right = width - 22, top = 16, bottom = 128;
  const span = Math.max(range[1] - range[0], 0.001), min = data?.min ?? 0, max = data?.max ?? 1;
  const padding = max === min ? Math.max(1, Math.abs(max) * 0.05) : (max - min) * 0.1;
  const y = (v: number) => bottom - (v - min + padding) / (max - min + padding * 2) * (bottom - top);
  const x = (t: number) => left + (t - range[0]) / span * (right - left);
  const path = data?.points.map((p, i, points) => { if (p.value === null) return ''; const op = i > 0 && points[i - 1].value !== null ? 'L' : 'M'; return `${op}${x(p.time).toFixed(1)},${y(p.value).toFixed(1)}${op === 'M' ? 'l0.01,0' : ''}`; }).join(' ') ?? '';
  const pointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    onInspect(range[0] + Math.max(0, Math.min(1, ((event.clientX - bounds.left) / bounds.width * width - left) / (right - left))) * span);
  };
  return <section className="obd-chart" aria-label={`${signal.originalName} chart`}>
    <div className="obd-chart-heading"><h3><i style={{ background: color }} />{signal.originalName}</h3><span>{number(reading?.value)} {signal.unit ?? 'unit unknown'}{reading?.stale ? ' · STALE' : ''}</span></div>
    {data?.count === 0 && <p className="obd-footnote">No numeric samples with valid times in this view.</p>}
    <svg ref={svgRef} viewBox={`0 0 ${width} 158`} role="slider" tabIndex={0} aria-label={`Inspect ${signal.originalName}`} aria-valuemin={range[0]} aria-valuemax={range[1]} aria-valuenow={Math.max(range[0], Math.min(range[1], cursor))} aria-valuetext={clock(cursor)} onKeyDown={e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); onInspect(Math.max(range[0], Math.min(range[1], cursor + (e.key === 'ArrowRight' ? 1 : -1) * span / 100))); } }} onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pointer(e); }} onPointerMove={e => { if (e.buttons) pointer(e); }}>
      {[0, 0.5, 1].map(f => <g key={f}><line x1={left} x2={right} y1={top + f * (bottom - top)} y2={top + f * (bottom - top)} stroke="#303942" /><text x={left - 8} y={top + f * (bottom - top) + 4} textAnchor="end">{number(max + padding - f * (max - min + 2 * padding))}</text></g>)}
      <path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {data && data.points.length < 100 && data.points.filter(p => p.value !== null).map((p, i) => <circle key={i} cx={x(p.time)} cy={y(p.value!)} r="2.5" fill={color} />)}
      {cursor >= range[0] && cursor <= range[1] && <line x1={x(cursor)} x2={x(cursor)} y1={top} y2={bottom} stroke="#fff" strokeDasharray="4 4" />}
      {(width < 420 ? [0, 0.5, 1] : [0, 0.25, 0.5, 0.75, 1]).map(f => <text key={f} x={left + f * (right - left)} y="151" textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}>{clock(range[0] + f * span)}</text>)}
    </svg>
    <div className="obd-chart-stats"><span>Min <b>{number(data?.min)}</b></span><span>Max <b>{number(data?.max)}</b></span><span>Sample mean <b>{number(data?.average)}</b></span><span>{number(data?.count)} samples in view</span></div>
  </section>;
}

export default function Analyzer() {
  const client = useRef<LogWorkerClient | null>(null);
  const staged = useRef<LogWorkerClient | null>(null);
  const [candidate, setCandidate] = useState<{ label: string; synthetic: boolean }>();
  const [session, setSession] = useState(0);
  const [committing, setCommitting] = useState(false);
  const sequence = useRef(0);
  const { confirm, dialog } = useConfirmation();
  const summary = useRef<HTMLDivElement>(null);
  const alert = useRef<HTMLParagraphElement>(null);
  const [ready, setReady] = useState(false);
  const [notebookContext, setNotebookContext] = useState<NotebookAnalysisContext>();
  const [activeClient, setActiveClient] = useState<LogWorkerClient | null>(null);
  const [info, setInfo] = useState<LogInfo | null>(null), [name, setName] = useState('');
  const [demo, setDemo] = useState(false);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [selected, setSelected] = useState<string[]>([]), [filter, setFilter] = useState('');
  const [range, setRange] = useState<[number, number]>([0, 1]), [cursor, setCursor] = useState(0);
  const [traces, setTraces] = useState<Trace[]>([]), [readings, setReadings] = useState<Reading[]>([]);
  const [phase, setPhase] = useState<Segment | null>(null);
  const [playing, setPlaying] = useState(false), [speed, setSpeed] = useState(1);
  const duration = info?.quality.duration ?? 0;
  useEffect(() => {
    let active = true;
    queueMicrotask(() => { if (active) setReady(true); });
    // A document held in the back/forward cache must not retain a usable log.
    const leave = () => { sequence.current++; staged.current?.dispose(); staged.current = null; client.current?.dispose(); client.current = null; };
    const returnToDocument = (event: PageTransitionEvent) => { if (event.persisted) window.location.reload(); };
    window.addEventListener('pagehide', leave);
    window.addEventListener('pageshow', returnToDocument);
    return () => { active = false; leave(); window.removeEventListener('pagehide', leave); window.removeEventListener('pageshow', returnToDocument); };
  }, []);
  useEffect(() => { if (info) reveal(summary.current); }, [info]);
  useEffect(() => { if (error) reveal(alert.current); }, [error]);
  const discard = () => {
    sequence.current++;
    if (staged.current) staged.current.dispose();
    else if (client.current) void client.current.request({ kind: 'discard' }).catch(() => {});
    staged.current = null;
    setCandidate(undefined); setPreview(null); setError(''); setBusy(false);
  };
  const load = async (file: Blob, label: string, synthetic: boolean) => {
    discard();
    const ticket = sequence.current;
    setPlaying(false); setBusy(true); setCandidate({ label, synthetic });
    try {
      const next = new LogWorkerClient(new ObdWorker());
      staged.current = next;
      const response = await next.request({ kind: 'load', file });
      if (ticket === sequence.current && 'kind' in response && response.kind === 'preview') setPreview(response.preview);
    } catch (e) {
      if (ticket !== sequence.current) return;
      discard();
      setError(e instanceof Error ? e.message : 'Import failed.');
    } finally { if (ticket === sequence.current) setBusy(false); }
  };
  const choose = (file: Blob, label: string, trigger: HTMLElement, synthetic = false) => {
    const begin = () => void load(file, label, synthetic);
    if (!info && !preview && !busy) return begin();
    confirm('Review replacement', `Opening ${label} discards any pending mapping edits. Accepting it replaces Run A, clears Run B and resets the charts. Your notebook draft stays intact.`, begin, trigger);
  };
  const reprocess = async (config?: MappingConfig): Promise<Preview | null> => {
    const current = staged.current ?? client.current;
    if (!current) return null;
    const ticket = ++sequence.current;
    setBusy(true); setError(''); setPlaying(false);
    try {
      const response = await current.request(config ? { kind: 'remap', config } : { kind: 'review' });
      if (ticket !== sequence.current || !('kind' in response) || response.kind !== 'preview') return null;
      setPreview(response.preview); return response.preview;
    } catch (e) { if (ticket === sequence.current) setError(e instanceof Error ? e.message : 'Mapping failed.'); return null; }
    finally { if (ticket === sequence.current) setBusy(false); }
  };
  const accept = async () => {
    const current = staged.current ?? client.current;
    if (!current || !preview) return;
    const ticket = ++sequence.current;
    setCommitting(true); setBusy(true); setError('');
    try {
      const response = await current.request({ kind: 'commit', revision: preview.revision });
      if (ticket !== sequence.current || !('kind' in response) || response.kind !== 'commit') return;
      if (candidate) {
        const previous = client.current;
        client.current = current; staged.current = null;
        setActiveClient(current); setSession(id => id + 1);
        setName(candidate.label); setDemo(candidate.synthetic); setCandidate(undefined);
        previous?.dispose();
      }
      setFilter(''); setPhase(null); setNotebookContext(undefined);
      setInfo(response.info); setPreview(null); setCursor(0); setTraces([]); setReadings([]); setRange([0, response.info.quality.duration]);
      setSelected(response.info.signals.filter(s => s.identity).slice(0, 3).map(s => s.id));
    } catch (e) { if (ticket === sequence.current) setError(e instanceof Error ? e.message : 'Cannot start analysis.'); }
    finally { if (ticket === sequence.current) { setBusy(false); setCommitting(false); } }
  };
  useEffect(() => {
    if (!info || !client.current) return;
    let active = true;
    client.current.request({ kind: 'view', signals: selected, start: range[0], end: range[1] }).then(r => { if (active && 'kind' in r && r.kind === 'view') setTraces(r.traces); }).catch(e => { if (active && client.current === activeClient) setError(e.message); });
    return () => { active = false; };
  }, [info, selected, range, activeClient]);
  useEffect(() => {
    if (!info || !client.current) return;
    let active = true;
    client.current.request({ kind: 'inspect', time: cursor }).then(r => { if (active && 'kind' in r && r.kind === 'inspect') { setReadings(r.readings); setPhase(r.phase ?? null); } }).catch(e => { if (active && client.current === activeClient) setError(e.message); });
    return () => { active = false; };
  }, [info, cursor, activeClient]);
  const ended = cursor >= duration;
  useEffect(() => {
    if (!playing || ended) return;
    let previous = performance.now();
    const timer = window.setInterval(() => { const now = performance.now(), delta = (now - previous) / 1000 * speed; previous = now; setCursor(t => Math.min(duration, t + delta)); }, 100);
    return () => window.clearInterval(timer);
  }, [playing, speed, duration, ended]);
  const isPlaying = playing && cursor < duration;
  const inspect = useCallback((time: number) => { setPlaying(false); setCursor(time); }, []);
  const timeline = useRef<HTMLDivElement>(null);
  const inspectPhase = (segment: Segment) => {
    inspect(segment.start);
    setRange([segment.start, segment.end]);
    reveal(timeline.current);
  };
  const zoom = (factor: number) => {
    const width = Math.min(duration, Math.max(0.1, (range[1] - range[0]) * factor));
    const center = cursor >= range[0] && cursor <= range[1] ? cursor : (range[0] + range[1]) / 2;
    const start = Math.max(0, Math.min(duration - width, center - width / 2)); setRange([start, Math.min(duration, start + width)]);
  };
  const pan = (direction: number) => { const width = range[1] - range[0], start = Math.max(0, Math.min(duration - width, range[0] + direction * width * 0.4)); setRange([start, start + width]); };
  // Only compact signal metadata and current worker summaries cross this seam.
  const currentContext = notebookContext?.info === info ? notebookContext : undefined;
  const notebookAnalysis: AnalysisEvidenceInput | undefined = info && !preview && !busy ? {
    signals: selected.flatMap(id => {
      const a = info.signals.find(s => s.id === id);
      if (!a) return [];
      const b = a.identity && currentContext?.regionB ? currentContext.bInfo?.signals.find(s => s.identity === a.identity && s.unit === a.unit && !s.ambiguity) : undefined;
      return b ? [compactSignal(a, 'A'), compactSignal(b, 'B')] : [compactSignal(a, 'A')];
    }),
    timeRegionA: { start: range[0], end: range[1] },
    regionA: currentContext?.regionA, regionB: currentContext?.regionB, comparison: currentContext?.comparison,
  } : undefined;
  const pair = currentContext?.activePair;
  const extraA = pair && info?.signals.find(s => s.id === pair.a && !selected.includes(s.id));
  const extraB = pair && currentContext?.bInfo?.signals.find(s => s.id === pair.b);
  const optionalPair = notebookAnalysis?.comparison && pair && extraA && extraB
    ? { owner: pair, signals: [compactSignal(extraA, 'A'), compactSignal(extraB, 'B')] }
    : undefined;
  const q = info?.quality;
  const importInfo = preview?.info ?? info;
  return <div className="obd-app">
    {dialog}
    <section className={`obd-import ${importInfo ? 'obd-import-compact' : ''}`} aria-label="Import a log">
      <div><span className="obd-kicker">01 / IMPORT</span><h2>{importInfo ? (preview ? candidate?.label ?? name : name) : 'Every drive tells a story.'}</h2><p>{importInfo ? `${importInfo.format} · ${number(importInfo.quality.parsed)} records · ${clock(importInfo.quality.duration)}` : 'Bring your recorded data. Explore what the sensors actually saw.'}</p></div>
      <div className="obd-import-actions"><label className="obd-button obd-primary">{busy ? 'Replace file' : importInfo ? 'Open another log' : 'Choose CSV or TSV log'}<input aria-label="Choose CSV log" disabled={!ready || committing} type="file" accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values" onChange={e => { const f = e.target.files?.[0]; if (f) choose(f, f.name, e.currentTarget); e.target.value = ''; }} /></label><button disabled={!ready || committing} onClick={e => choose(new Blob([demoCsv()], { type: 'text/csv' }), 'Synthetic demo · illustrative data', e.currentTarget, true)}>Explore demo</button><ShareToolButton /></div>
      {!importInfo && <p className="obd-import-note">CSV / TSV · up to 25 MiB, 250,000 records, 2 million cells · comma, semicolon or tab</p>}
    </section>
    <p className="obd-privacy">◉ Your log stays in memory in this browser. Only mapping templates and notebook notes you explicitly save persist locally. Raw logs and the analysis session are never saved or restored. Nothing is uploaded. Leaving or reloading clears the logs; returning starts a new analysis.</p>
    <AnalyzerGuide stage={preview ? 'mapping' : info ? 'analyze' : 'choose'} demo={(candidate?.synthetic ?? demo) && !!importInfo} />
    {busy && <div className="obd-notice" role="status">Preparing your data in the background… {!committing && <button onClick={discard}>Cancel import</button>}</div>}
    {error && <p className="obd-error" ref={alert} tabIndex={-1} role="alert">{error}</p>}
    {preview && <ImportPreview preview={preview} busy={busy} onReprocess={reprocess} onAccept={() => void accept()} onBack={info ? discard : undefined} />}
    {!info && !preview && !busy && <div className="obd-empty-grid"><section><span>02 / UNDERSTAND</span><h3>Trust the timeline.</h3><p>See missing samples, recording gaps and uncertain units before reading a chart.</p></section><section><span>03 / INSPECT</span><h3>What happened here?</h3><p>Tap a moment to see synchronized readings, their source times and how old they are.</p></section><section><span>04 / EXPLORE</span><h3>Follow the relationships.</h3><p>Replay real elapsed time. Compare RPM, throttle and the signals your file contains.</p></section></div>}
    {info && q && !preview && <>
      <div className="obd-review-mapping" ref={summary} tabIndex={-1} role="region" aria-label="Run A quality"><strong>Run A · Import quality</strong><button onClick={() => reveal(timeline.current)}>View charts</button><button disabled={busy} onClick={() => void reprocess()}>Review mapping</button></div>
      <div className="obd-summary"><div><span>Duration</span><strong>{clock(duration)}</strong></div><div><span>Recognized / custom</span><strong>{q.recognized} / {q.unknown}</strong></div><div><span>Missing values</span><strong>{number(q.missingValues)}</strong></div><div><span>Recording gaps</span><strong>{q.gaps}</strong></div></div>
      <details className="obd-quality"><summary>Import quality & source mapping <span>{q.warningCount} notices · {q.rejected} rejected records</span></summary>
        <dl><div><dt>Parsed / rejected</dt><dd>{q.parsed} / {q.rejected}</dd></div><div><dt>Missing / invalid values</dt><dd>{q.missingValues} / {q.invalidValues}</dd></div><div><dt>Missing timestamps</dt><dd>{q.missingTimes}</dd></div><div><dt>Duplicate / backwards times</dt><dd>{q.duplicateTimes} / {q.backwardsTimes}</dd></div><div><dt>Intervals min / median / max</dt><dd>{number(q.intervalMin)} / {number(q.intervalMedian)} / {number(q.intervalMax)} s</dd></div><div><dt>Sampling</dt><dd>{q.intervalMedian === null ? 'Insufficient timestamps' : `${q.irregular ? 'Irregular' : 'Regular'} · ${number(1 / q.intervalMedian)} Hz median`}</dd></div></dl>
        <p>Cadence is the spacing between recorded samples. File-row cadence does not guarantee each channel refreshed at that rate. Intervals use distinct sorted timestamps. Backwards clocks are reported, never repaired. Numeric values with no usable time remain in source data but are excluded from charts.</p>
        <ul>{q.warnings.map((w, i) => <li key={i}>{w}</li>)}</ul>{q.warningCount > 50 && <p>Showing first 50 notices of {q.warningCount}.</p>}
        <div className="obd-table-scroll"><table><caption>Original columns → canonical signals</caption><thead><tr><th>Original column</th><th>Identity</th><th>Source → display unit</th><th>Missing / nonnumeric</th></tr></thead><tbody>{info.signals.map(s => <tr key={s.id}><td>{s.originalName}<small>{s.id}</small></td><td>{s.identity ?? 'Custom / unknown'}{s.provenance && <small>{s.provenance.reason}<br />Interpreted unit: {s.provenance.interpretedUnit ?? 'unknown'}</small>}</td><td>{s.originalUnit ?? 'unknown'} → {s.unit ?? 'unknown'}{s.ambiguity && <small>{s.ambiguity}</small>}</td><td>{s.missing} / {s.invalid}</td></tr>)}</tbody></table></div>
      </details>
      <div className="obd-workspace">
        <aside className="obd-signals"><span className="obd-kicker">02 / SIGNALS</span><h2>Build your view.</h2><label className="obd-search">Find a signal<input type="search" value={filter} onChange={e => setFilter(e.target.value)} placeholder="RPM, throttle, custom…" /></label><p>Choose up to six. Each chart has its own scale. Start with RPM, speed and a signal relevant to your question, if available.</p><details className="obd-term-help"><summary>PID and fuel-trim help</summary><p>PID means parameter ID: the identity of a reported signal. Confirm its bank, sensor and units. STFT (short-term fuel trim) is the controller’s immediate fueling correction; LTFT (long-term fuel trim) is its learned correction. Positive trim adds fuel relative to the base calculation, negative trim removes it. Neither identifies a failed part by itself.</p></details><div className="obd-signal-list">{info.signals.filter(s => s.originalName.toLowerCase().includes(filter.toLowerCase())).map(s => <label key={s.id}><input type="checkbox" checked={selected.includes(s.id)} disabled={!selected.includes(s.id) && selected.length >= 6} onChange={e => setSelected(ids => e.target.checked ? [...ids, s.id] : ids.filter(id => id !== s.id))} /><span>{s.originalName}<small>{s.identity ?? 'Custom signal'} · {s.unit ?? 'unit unknown'}</small></span></label>)}</div></aside>
        <div className="obd-explorer" ref={timeline} tabIndex={-1} aria-label="Run A timeline" role="region">
          <div className="obd-toolbar"><div><span className="obd-kicker">03 / TIMELINE</span><h2>Find the moment.</h2></div><div className="obd-zoom"><button onClick={() => pan(-1)} aria-label="Pan earlier">←</button><button onClick={() => zoom(0.5)} disabled={!duration} aria-label="Zoom in">+</button><button onClick={() => zoom(2)} disabled={!duration} aria-label="Zoom out">−</button><button onClick={() => pan(1)} aria-label="Pan later">→</button><button onClick={() => setRange([0, duration])}>Reset</button></div></div>
          <div className="timeline-bounds">
            <span>Visible timeline · {clock(range[0])}–{clock(range[1])}</span>
            {currentContext?.regionA && <span>Selected phase · {clock(currentContext.regionA.segment.start)}–{clock(currentContext.regionA.segment.end)}</span>}
            {(cursor < range[0] || cursor > range[1]) && <button onClick={() => setRange([0, duration])}>Show cursor at {clock(cursor)}</button>}
          </div>
          <p className="obd-chart-help">Tap or drag a chart to inspect. Use arrow keys when focused. Lines connect recorded samples; gaps stay open.</p>
          {selected.length === 0 && <p className="obd-notice">Select signals to start exploring.</p>}
          {selected.map((id, i) => { const signal = info.signals.find(s => s.id === id)!; return <Chart key={id} signal={signal} data={traces.find(t => t.id === id)} reading={readings.find(r => r.id === id)} range={range} cursor={cursor} color={colors[i]} onInspect={inspect} />; })}
          <div className="obd-playback"><button className="obd-primary" disabled={!duration} onClick={() => { if (isPlaying) setPlaying(false); else { if (cursor >= duration) setCursor(0); setPlaying(true); } }}>{isPlaying ? 'Pause' : 'Play'}</button><output aria-label="Cursor time">{clock(cursor)}</output><label className="obd-scrub">Log position<input aria-label="Log position" type="range" min="0" max={duration || 1} step="0.01" value={cursor} disabled={!duration} onChange={e => inspect(+e.target.value)} /></label><label>Speed<select aria-label="Playback speed" value={speed} onChange={e => setSpeed(+e.target.value)}>{[0.25, 1, 2, 5, 10].map(v => <option key={v} value={v}>{v}×</option>)}</select></label></div>
          <p className="obd-footnote">Playback respects elapsed time, including gaps. View statistics use full-resolution samples; the mean is sample-weighted, not time-weighted.</p>
        </div>
        <aside className="obd-state"><div className="obd-state-title"><span className="obd-kicker">04 / VEHICLE STATE</span><h2>What happened here?</h2><output>{clock(cursor)}</output></div><p>A stale reading is far from the cursor in recorded time; it does not prove a failed sensor. Exporters can also repeat old values with new row timestamps. Nearest recorded value. No interpolation. Signed Δ is sample time minus cursor time.</p><div className="obd-phase-context" data-testid="current-phase"><strong>Phase: {phase?.phase ?? 'unclassified'}</strong>{phase && <><p>{clock(phase.start)}–{clock(phase.end)} · {number(phase.duration)} s</p><small>{phase.evidence}</small><p>Phase boundary at {clock(phase.start)}; a deterministic observation, not a fault.</p></>}</div><div className="obd-readings">{selected.map((id, i) => { const s = info.signals.find(s => s.id === id)!, r = readings.find(r => r.id === id); return <div className={`obd-reading ${r?.stale ? 'is-stale' : ''}`} key={id} style={{ borderLeftColor: colors[i] }}><span>{s.originalName}</span><strong>{number(r?.value)} <small>{s.unit ?? 'unit unknown'}</small></strong>{r?.time != null ? <><small>Sample {clock(r.time)} · Δ {r.offset! > 0 ? '+' : ''}{number(r.offset)} s {r.stale ? '· STALE' : ''}</small><small>Source: {r.source} {s.originalUnit ?? ''}</small>{s.provenance?.state === 'user' && <small>Interpreted as: {s.provenance.interpretedUnit ?? 'native / unknown'}</small>}</> : <small>No numeric sample with a valid timestamp</small>}{s.ambiguity && <small className="obd-ambiguity">{s.ambiguity}</small>}</div>; })}</div><details><summary>How readings are selected</summary><p>Closest numeric sample in either direction; ties choose the earlier time. Duplicate times use the first original row. A reading is stale beyond the larger of 2 seconds or 3× that signal’s median positive interval. A future sample has a positive Δ. Stale values remain visible.</p></details></aside>
      </div>
      <section className="obd-events"><div><span className="obd-kicker">05 / OBSERVATIONS</span><h2>Markers, with evidence.</h2><p>Recording-gap rule: greater than max(5 seconds, 5× median positive interval). These are data observations, not vehicle faults.</p></div><div>{info.events.length ? info.events.map((event, i) => <button key={i} onClick={() => { inspect(event.time); setRange([Math.max(0, event.start - 5), Math.min(duration, event.time + 5)]); }}>{clock(event.time)} <span>{event.label}</span> ↗</button>) : <p>No gaps meeting this rule.</p>}</div></section>
    </>}
    {info && activeClient && <div hidden={!!preview}><DriveAnalysis key={session} onNotebookContext={setNotebookContext} demo={demo} client={activeClient} info={info} name={name} onInspect={inspectPhase} /></div>}
    <ObservationNotebook analysis={notebookAnalysis} optionalPair={optionalPair} />
  </div>;
}
