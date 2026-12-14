import { BreadcrumbData } from '../../../components/seo-structured-data';
import { articleImage, pageMetadata } from '../../../lib/site-seo';
import SiteHeader from '../../../components/site-header';
import SiteFooter from '../../../components/site-footer';
import Explorer from '../../../components/torque-power/explorer';
import Link from '../../../components/document-link';
import { torquePowerExplorerTool, nascarV8Article, toyota2JzArticle, turboVsSuperchargerArticle } from '../../../lib/torquegirl-content';
import './style.css';

export const metadata = pageMetadata({
  path: torquePowerExplorerTool.path, title: "Torque, Horsepower & RPM Calculator",
  description: "Calculate torque or horsepower from RPM in Nm, lb-ft, kW and mechanical hp. Explore supplied samples with torque and power curves and peak readouts.",
  image: articleImage(nascarV8Article),
});
export default function ExplorerPage() {
  return <main className="tp-page"><SiteHeader active="Tools" />
    <BreadcrumbData trail={[{ name: 'Tools', path: '/tools' }, { name: torquePowerExplorerTool.title, path: torquePowerExplorerTool.path }]} />
    <section className="tp-hero">
      <h1>Torque–Power <em>Explorer</em></h1>
      <p className="tp-local">Local calculations only. No uploads or analytics. Leaving or reloading clears your inputs.</p>
    </section>
    <Explorer />
    <section className="tp-context" aria-label="Torque and power learning context"><h2>Why the peaks can differ</h2><p>Power equals torque multiplied by angular speed. As RPM rises, power can keep rising even after torque starts falling. Peak torque RPM can therefore differ from peak power RPM; the supplied samples determine what this explorer reports.</p><h2>The units matter</h2><p>P(W) = torque(Nm) × RPM × 2π / 60. One mechanical hp is approximately 745.699872 W; metric PS is a different unit and is not supported. Nm/lb-ft and kW/hp conversions preserve the quantity. Display values are rounded; calculations use the SI relationship.</p><p>The familiar 5252 RPM numerical equality applies only to lb-ft and mechanical hp. Separate plot scales here show no physical crossover. Unit conversion does not equate wheel, flywheel, net or gross ratings.</p><h2>Samples, not a performance prediction</h2><p>Peaks come only from supplied points. Lines between markers are visual guides, not measured or predicted values between samples. A synthetic or arbitrary curve describes no actual engine capability. This tool provides no tuning advice, diagnosis or real-engine guarantees.</p></section>
    <section className="tp-context tp-reading" aria-labelledby="tp-reading-heading"><h2 id="tp-reading-heading">Follow the engineering into the stories</h2><p>Connect the numbers with airflow, engine speed and the choices that shape power delivery. The synthetic curve is an example. Open guides in another tab to keep your inputs here. Leaving clears the calculator and curve.</p><ul>{[nascarV8Article, toyota2JzArticle, turboVsSuperchargerArticle].map(article => <li key={article.path}><Link href={article.path}>{article.title}</Link><p>{article.description}</p></li>)}</ul><Link href="/tools">Back to TorqueGirl Tools</Link></section>
    <SiteFooter />
  </main>;
}
