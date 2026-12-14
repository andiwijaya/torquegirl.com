/** Illustrative synthetic data, never a real vehicle or diagnostic reference. */
const loadWave = (i: number) => Math.max(0, Math.sin(i / 100));
export const demoRpm = (i: number) => Math.round(850 + loadWave(i) * 3500);

export function demoCsv(rows = 1200): string {
  const lines = ['Time (s),Engine RPM (rpm),Vehicle speed (km/h),Throttle position (%),Coolant temperature (C),STFT Bank 1 (%),MAP (kPa),Battery voltage (V),Custom status'];
  for (let i = 0; i < rows; i++) {
    const t = i / 10 + (i >= rows / 2 ? 12 : 0), wave = loadWave(i);
    lines.push(`${t.toFixed(1)},${demoRpm(i)},${(wave * 95).toFixed(1)},${(12 + wave * 72).toFixed(1)},${i % 10 ? '' : (87 + i / rows * 5).toFixed(1)},${i % 3 ? '' : (Math.sin(i / 40) * 8).toFixed(1)},${(32 + wave * 61).toFixed(1)},13.9,${i % 2 ? 'RUN' : 'READY'}`);
  }
  return lines.join('\n');
}
