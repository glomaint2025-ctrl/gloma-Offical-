import LegalPage, { COMPANY } from '../components/LegalPage.jsx';
import TransitionLink from '../components/TransitionLink.jsx';

export default function Terms() {
  return (
    <LegalPage
      title="Terms & Conditions"
      eyebrow="Legal"
      description="The terms for using the Gloma International website, services and GlomaMind."
      crumb="Terms & Conditions"
      updated="20 November 2026"
    >
      <p>
        These Terms & Conditions ("Terms") govern your use of <a href={COMPANY.website}>glomaint.com</a>, the digital agency
        services of <strong>{COMPANY.legalName}</strong> ("Gloma International", "we", "us"), and <strong>GlomaMind</strong>,
        our AI customer-support platform. By using them you agree to these Terms. If you use GlomaMind for a company, you
        confirm you are authorised to accept these Terms for it.
      </p>

      <h2>1. Our services</h2>
      <ul>
        <li><strong>Agency services</strong>: web and mobile development, IT solutions, content, social media and branding, as agreed in a written quotation or contract. That agreement prevails where it differs from these Terms.</li>
        <li><strong>GlomaMind</strong>: a subscription platform that lets businesses connect messaging channels such as WhatsApp and Telegram, upload their own business information, and answer customer questions automatically with AI, with a shared inbox for their staff.</li>
      </ul>

      <h2>2. Accounts</h2>
      <p>
        You must give accurate information, keep your login details secure and tell us immediately about unauthorised use.
        Business owners are responsible for the actions of the team members they invite.
      </p>

      <h2>3. Acceptable use</h2>
      <p>You must not use our services to:</p>
      <ul>
        <li>Send spam, unsolicited bulk messages or messages to people who have not agreed to hear from you.</li>
        <li>Break the law, infringe others' rights, or share harmful, fraudulent, hateful or adult content.</li>
        <li>Collect payment card numbers, passwords or sensitive personal data through chat.</li>
        <li>Attempt to access other customers' data, disrupt our systems or reverse-engineer the platform.</li>
      </ul>

      <h2>4. WhatsApp and other messaging channels</h2>
      <p>
        GlomaMind connects to WhatsApp through Meta&apos;s WhatsApp Business Platform. When you connect a WhatsApp number you
        accept Meta&apos;s WhatsApp Business terms during the connection, and you must comply with the{' '}
        <a href="https://whatsappbusiness.com/policy/" target="_blank" rel="noopener noreferrer">WhatsApp Business Messaging Policy</a>,
        the WhatsApp Business Terms and{' '}
        <a href="https://www.facebook.com/policies_center/commerce" target="_blank" rel="noopener noreferrer">Meta&apos;s Commerce Policy</a>. In particular you agree to:
      </p>
      <ul>
        <li>Message only people who gave you their number and agreed to hear from you, and stop messaging anyone who asks you to.</li>
        <li>Reply freely only within 24 hours of a customer&apos;s last message; after that, use Meta-approved message templates.</li>
        <li>Not use WhatsApp for products or services Meta restricts or prohibits (for example firearms, tobacco, drugs and medical products, adult products, or alcohol without meeting Meta&apos;s conditions).</li>
        <li>Keep your WhatsApp business profile accurate, including a way for customers to contact you.</li>
      </ul>
      <p>
        You are responsible for message fees Meta charges to your WhatsApp Business Account; you pay these to Meta directly.
        GlomaMind&apos;s fees are for our software only and do not include WhatsApp messaging. Meta may restrict, suspend or end
        access to WhatsApp for any business or for GlomaMind at its discretion, which can interrupt your WhatsApp channel; we will
        tell you as soon as we can if that happens. We may suspend a channel that puts the platform or other customers at risk,
        and we must stop a channel if Meta instructs us to.
      </p>

      <h2>5. AI-generated replies and human support</h2>
      <p>
        GlomaMind generates replies from the information you provide. You are responsible for keeping that information
        accurate and up to date and for reviewing how the assistant answers. AI can make mistakes; GlomaMind is designed to
        hand a conversation to your staff when it cannot find a reliable answer or a customer asks for a person, and your staff
        can take over at any time. You agree to keep a real way for customers to reach a person, such as your staff replying
        in the GlomaMind inbox, a phone number or an email address.
      </p>
      <p>
        GlomaMind provides first-line support for the GlomaMind software and your connection to it. Questions about your
        WhatsApp Business Account, Meta billing or Meta enforcement may need to be resolved with Meta.
      </p>

      <h2>6. Your content and data</h2>
      <p>
        You keep ownership of the content you upload and the conversations with your customers. You authorise us to receive,
        store and process your messaging data, including your customers&apos; WhatsApp messages, on your behalf and only to provide
        GlomaMind to you, as you instruct through your settings. This includes sending message text and relevant extracts of your
        knowledge base to our AI provider (Google Gemini) to generate replies. We do not use your conversations to train AI models
        or for any other purpose of our own, and we do not share them with other customers. You confirm you have the right to use
        your content and that you have given your customers any notices required by law. Personal data is handled as described in
        our <TransitionLink to="/privacy-policy">Privacy Policy</TransitionLink>.
      </p>

      <h2>7. Fees and payment</h2>
      <p>
        Subscription plans, prices and limits are shown before you subscribe or in your quotation. Fees are payable in
        advance and are non-refundable except where required by law or agreed in writing. Messaging fees charged by Meta or
        other providers are separate. We may change prices with at least 30 days' notice.
      </p>

      <h2>8. Intellectual property</h2>
      <p>
        The GlomaMind software, our website and our brand belong to Gloma International. Ownership of deliverables from agency
        projects passes to the client on full payment unless the contract says otherwise.
      </p>

      <h2>9. Availability and changes</h2>
      <p>
        We aim to keep our services available and secure but do not guarantee uninterrupted operation. Third-party services
        such as WhatsApp, Telegram or AI providers may change or become unavailable, which can affect features.
      </p>

      <h2>10. Limitation of liability</h2>
      <p>
        To the extent allowed by law, we are not liable for indirect or consequential losses, lost profits or data loss
        caused by third-party services. Our total liability is limited to the fees you paid us in the 3 months before the
        claim.
      </p>

      <h2>11. Suspension and termination</h2>
      <p>
        You can cancel at any time. We may suspend or close accounts that breach these Terms. After closure you can request
        an export of your data within 30 days; it is then deleted as described in the Privacy Policy.
      </p>

      <h2>12. Governing law</h2>
      <p>These Terms are governed by the laws of Sri Lanka, and the courts of Colombo have jurisdiction.</p>

      <h2>13. Changes to these Terms</h2>
      <p>We may update these Terms. The date at the top shows the latest version; continued use after changes means you accept them.</p>
    </LegalPage>
  );
}
