import PageHeader from '../components/PageHeader.jsx';
import Reveal from '../components/Reveal.jsx';
import SplitReveal from '../components/SplitReveal.jsx';
import CtaBand from '../components/CtaBand.jsx';
import TransitionLink from '../components/TransitionLink.jsx';
import usePageTitle from '../usePageTitle.js';
import { COMPANY, FOUNDER } from '../seo/site.js';

export default function Founder() {
  usePageTitle('Chathura Laknath Pallewatte — Founder & CEO | Gloma International');
  return (
    <>
      <PageHeader
        eyebrow="Leadership"
        title={FOUNDER.name}
        description={`Founder, CEO & Managing Director of ${COMPANY.legalName}`}
        crumb="Founder & CEO"
      />

      <section>
        <div className="container">
          <div className="about-split founder-profile">
            <Reveal>
              <img
                src="/assets/founder.png"
                alt={`${FOUNDER.honorific} ${FOUNDER.name}, Founder & CEO of Gloma International`}
                className="founder-photo"
                width="1024"
                height="558"
              />
            </Reveal>
            <div>
              <div className="eyebrow">{FOUNDER.jobTitle}</div>
              <SplitReveal>{`${FOUNDER.honorific} ${FOUNDER.name}`}</SplitReveal>
              <p className="founder-summary">{FOUNDER.summary}</p>
              {FOUNDER.bio.map((p) => (
                <p key={p.slice(0, 24)} style={{ marginTop: 14 }}>{p}</p>
              ))}
              <div className="tag-row">
                {FOUNDER.knowsAbout.map((k) => <span className="tag-pill" key={k}>{k}</span>)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-soft">
        <div className="container">
          <Reveal className="section-head">
            <div className="eyebrow" style={{ justifyContent: 'center' }}>At a glance</div>
            <SplitReveal>Profile</SplitReveal>
          </Reveal>
          <dl className="founder-facts">
            <Reveal as="div" className="feature-card"><dt>Full name</dt><dd>{FOUNDER.name}</dd></Reveal>
            <Reveal as="div" className="feature-card"><dt>Roles</dt><dd>{FOUNDER.roles.join(', ')}</dd></Reveal>
            <Reveal as="div" className="feature-card"><dt>Company</dt><dd><TransitionLink to="/about">{COMPANY.legalName}</TransitionLink></dd></Reveal>
            <Reveal as="div" className="feature-card"><dt>Based in</dt><dd>Pannipitiya, Sri Lanka</dd></Reveal>
            <Reveal as="div" className="feature-card"><dt>Products</dt><dd><TransitionLink to="/glomamind">GlomaMind AI customer support</TransitionLink></dd></Reveal>
            <Reveal as="div" className="feature-card"><dt>Contact</dt><dd><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></dd></Reveal>
          </dl>
        </div>
      </section>

      <CtaBand
        title="Work With Gloma International"
        text="Tell us about your idea and we'll help turn it into a business."
        buttonLabel="Start Your Project"
      />
    </>
  );
}
