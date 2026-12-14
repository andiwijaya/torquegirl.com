import { ArrowUpRight, ChartNoAxesCombined, Gauge, NotebookPen } from 'lucide-react';
import SiteHeader from '../components/site-header';
import SiteFooter from '../components/site-footer';
import Link from '../components/document-link';
import { JsonLd } from '../components/seo-structured-data';
import { homeImage, pageMetadata, publisher, siteName, siteUrl } from '../lib/site-seo';
import { nascarV8Article, obd2LiveDataArticle, obd2RecordingArticle, obd2AnalyzerTool, torquePowerExplorerTool } from '../lib/torquegirl-content';
import { demoRpm } from '../lib/obd/demo';

export const metadata = pageMetadata({
  path: '/', title: 'OBD2 Log Analyzer & Torque Calculator',
  description: 'Analyze OBD2 logs, compare drives, plan a retest and calculate torque or power from RPM. Work in your browser with no uploads or account.',
});

const guides = [
  { article: obd2RecordingArticle, id: 'obd2' },
  { article: obd2LiveDataArticle, id: 'obd2-live-data' },
  { article: nascarV8Article, id: 'engine-legends' },
];

// Plot the first minute of the built-in demo. The selected interval uses every sample.
function DemoTrace() {
  const points = Array.from({ length: 121 }, (_, index) => {
    const i = Math.min(index * 5, 599);
    return `${i},${(92 - demoRpm(i) / 50).toFixed(2)}`;
  }).join(' ');
  const idle = Array.from({ length: 286 }, (_, i) => demoRpm(314 + i));
  const mean = idle.reduce((sum, v) => sum + v, 0) / idle.length;
  return <figure className="garage-figure">
    <img src={homeImage.url} srcSet={`/torque-girl-hero-640.webp 640w, ${homeImage.url} 1024w`}
      sizes="(max-width: 820px) 100vw, 46vw" alt={homeImage.alt} width={homeImage.width} height={homeImage.height} fetchPriority="high" />
    <figcaption>
      <div><span>Synthetic demo · Run A</span><strong>{mean.toFixed(2)} RPM</strong></div>
      <svg viewBox="0 0 600 94" role="img" aria-label="Engine speed rises, then settles at idle for the highlighted interval.">
        <path d="M0 18H600 M0 46H600 M0 75H600" stroke="#53616c" strokeDasharray="4 6" />
        <rect x="314" y="1" width="285" height="92" fill="#fc565d" opacity=".14" />
        <polyline fill="none" stroke="#ff626a" strokeWidth="3" points={points} />
        <path d="M314 1V93" stroke="#f6f7f9" strokeDasharray="4 5" />
        <circle cx="314" cy="75" r="6" fill="#fff" />
      </svg>
      <div><span>Idle · {idle.length} samples</span><span>31.4–59.9 s · mean</span></div>
    </figcaption>
  </figure>;
}

export default function Home() {
  return <main className="site-shell home-page">
    <SiteHeader active="Home" />
    <JsonLd id="website-data" data={{ '@type': 'WebSite', name: siteName, url: siteUrl('/'), inLanguage: 'en', publisher }} />
    <section className="garage-intro" id="top" tabIndex={-1}>
      <div id="tools" tabIndex={-1}>
        <p className="garage-label">Automotive tools</p>
        <h1>Work with your car’s <em>data.</em></h1>
        <p className="garage-lead">Check a drive log, compare two runs or calculate power from torque and RPM.</p>
        <div className="hero-actions">
          <Link className="work-link primary" href={obd2AnalyzerTool.path}><ChartNoAxesCombined aria-hidden="true" />{obd2AnalyzerTool.action}</Link>
          <Link className="work-link" href={torquePowerExplorerTool.path}><Gauge aria-hidden="true" />{torquePowerExplorerTool.action}</Link>
        </div>
        <Link className="notebook-link" href={obd2AnalyzerTool.path + '#observation-notebook'}><NotebookPen size={18} aria-hidden="true" />Open observation notebook <ArrowUpRight size={16} aria-hidden="true" /></Link>
        <p className="garage-local">No account or uploads. Only notes and mapping templates you save stay in this browser. Logs clear when you leave.</p>
      </div>
      <DemoTrace />
    </section>
    <div id="explore" tabIndex={-1}>
      <section className="garage-examples" aria-label="Synthetic examples" id="how-it-works" tabIndex={-1}>
        <article>
          <p className="garage-label">01 / Compare drives</p>
          <h2>What changed at cruise?</h2>
          <p>In two synthetic runs, long-term fuel trim fell from 10.8% to 4.3% under similar conditions. Save the difference and the conditions for your next test.</p>
          <Link href={obd2AnalyzerTool.path}>Compare OBD2 logs <ArrowUpRight aria-hidden="true" /></Link>
        </article>
        <article>
          <p className="garage-label">02 / Calculate power</p>
          <h2>How much power is that?</h2>
          <p>At 3,000 RPM, a sample torque of 100 Nm gives 31.42 kW or 42.13 mechanical hp. Try another speed or plot your own torque curve.</p>
          <Link href={torquePowerExplorerTool.path}>Explore torque and power <ArrowUpRight aria-hidden="true" /></Link>
        </article>
      </section>
      <section className="garage-guides" id="featured" tabIndex={-1}>
        <p className="garage-label">Field guides</p>
        <h2>From a first log to a running engine.</h2>
        <div id="latest" tabIndex={-1}>
          {guides.map(({ article, id }) => <article key={id} id={id} tabIndex={-1}>
            <Link href={article.path} className="guide-link">
              <img src={article.heroImage} alt={article.heroAlt} width={article.heroWidth} height={article.heroHeight} loading="lazy" />
              <span>{article.category} / {article.readingTime}</span>
              <h3>{article.title} <ArrowUpRight size={21} aria-hidden="true" /></h3>
            </Link>
          </article>)}
        </div>
        <nav id="technology" aria-label="Browse engineering topics" tabIndex={-1}>
          <Link href="/technology">Technology</Link>
          <Link id="obd2-comparison" href="/technology#obd2-scanner-vs-code-reader">Scanner vs. code reader</Link>
          <Link id="obd2-codes" href="/technology#how-to-read-obd2-codes">Diagnostic codes</Link>
          <Link href="/engines">Engines</Link>
          <Link href="/off-track">Off Track</Link>
        </nav>
      </section>
    </div>
    <section className="garage-about" id="about" tabIndex={-1}>
      <div><p className="garage-label">About TorqueGirl</p><h2>Curiosity under the hood.</h2></div>
      <div id="follow" tabIndex={-1}>
        <p>TorqueGirl pairs hands-on tools with engineering stories. Follow a signal from the dashboard to the engine, then take a better question back to the garage.</p>
        <Link href="mailto:hello@torquegirl.com">Get in touch <ArrowUpRight aria-hidden="true" size={19} /></Link>
      </div>
    </section>
    <SiteFooter />
  </main>;
}
