import PageHeader from './PageHeader.jsx';
import usePageTitle from '../usePageTitle.js';

import { COMPANY } from '../seo/site.js';

// Company identity now lives in seo/site.js (shared with the structured data);
// re-exported here so existing imports keep working.
export { COMPANY };

export default function LegalPage({ title, eyebrow, description, crumb, updated, children }) {
  usePageTitle(`${title} — Gloma International`);
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={title} description={description} crumb={crumb} />
      <section>
        <div className="container">
          <article className="legal-content">
            <p className="legal-updated">Last updated: {updated}</p>
            {children}
            <div className="legal-contact">
              <h2>Contact us</h2>
              <p>
                <strong>{COMPANY.legalName}</strong><br />
                {COMPANY.address}<br />
                Phone: <a href="tel:+94117110174">{COMPANY.phone}</a><br />
                Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
              </p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
