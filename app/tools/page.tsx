import SiteHeader from '../../components/site-header';
import SiteFooter from '../../components/site-footer';
import Link from '../../components/document-link';
import { articleImage, pageMetadata } from '../../lib/site-seo';
import { tools, obd2RecordingArticle } from '../../lib/torquegirl-content';
import './tools-index.css';
export const metadata = pageMetadata({
  path: '/tools', title: 'Automotive Data & Engineering Tools',
  description: 'Use the OBD2 Log Analyzer to compare CSV and TSV logs, or the Torque–Power Explorer to calculate torque and horsepower from RPM. Both run in your browser.',
  image: articleImage(obd2RecordingArticle),
});
export default function ToolsPage() {
  return <main className="site-shell tools-index">
    <SiteHeader active="Tools" />
    <section className="tool-intro">
      <p className="garage-label">TorqueGirl tools</p>
      <h1>Work with your data.</h1>
      <p>Open a log or run a calculation. Everything stays in your browser.</p>
    </section>
    <section className="tool-index-grid" aria-label="TorqueGirl tools">
      {tools.map((tool, i) => <article className="tool-index-card" key={tool.path}>
        <div>
          <h2>{tool.title}</h2>
          <p>{i === 0 ? 'Review CSV or TSV data, compare drives and plan a retest.' : 'Find torque or power at a given RPM and explore a curve.'}</p>
          <Link className="work-link primary" href={tool.path}>{tool.action}</Link>
        </div>
        <img src={tool.image} alt={tool.imageAlt} />
      </article>)}
    </section>
    <section className="tool-index-journey">
      <h2>Returning for a retest?</h2>
      <p>Open your <Link href="/tools/obd2-log-analyzer#observation-notebook">local observation notebook</Link> without importing a log. Only the notes and mapping templates you save remain here. Download a JSON backup to keep your notes.</p>
      <p>New to logging? <Link href={obd2RecordingArticle.path}>Prepare and export an OBD2 log</Link>.</p>
    </section>
    <SiteFooter />
  </main>;
}
