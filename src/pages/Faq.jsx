import PageHeader from '../components/PageHeader.jsx';
import Reveal from '../components/Reveal.jsx';
import CtaBand from '../components/CtaBand.jsx';
import usePageTitle from '../usePageTitle.js';
import { FAQS } from '../seo/site.js';

export default function Faq() {
  usePageTitle('Frequently Asked Questions — Gloma International');
  return (
    <>
      <PageHeader
        eyebrow="FAQ"
        title="Frequently Asked Questions"
        description="Quick answers about Gloma International, our founder, our services and how we work."
        crumb="FAQ"
      />

      <section>
        <div className="container">
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <Reveal as="details" className="faq-item" key={f.q} open={i === 0}>
                <summary><h2>{f.q}</h2></summary>
                <p>{f.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        title="Still Have a Question?"
        text="Talk to our team and we'll point you in the right direction."
        buttonLabel="Contact Us"
      />
    </>
  );
}
