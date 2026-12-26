import type { Metadata } from "next";
import { CompanyBlock, LegalPage } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy policy — wishyclips" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <p>
        This policy explains what personal data {LEGAL.brand} processes, why, and your rights under the EU General Data
        Protection Regulation (GDPR).
      </p>

      <h2>1. Data controller</h2>
      <CompanyBlock />

      <h2>2. What we collect and why</h2>
      <ul>
        <li>
          <strong>Face photos</strong> you upload, to generate your preview and video. We use them only to produce images
          of those people. We do not use them to identify anyone, train models, or for any other purpose. Legal basis:
          your consent, and our contract with you.
        </li>
        <li>
          <strong>Names and message</strong> you enter (&quot;From&quot;, &quot;To&quot;, message), to personalize what we send.
        </li>
        <li>
          <strong>Generated preview images and videos.</strong>
        </li>
        <li>
          <strong>Your timezone</strong>, read from your browser at checkout, to email you reminders before your
          midnight on New Year&apos;s Eve, only if you switch them on from your order page.
        </li>
        <li>
          <strong>Contact letter:</strong> the name, email and message you send us, used only to answer you.
        </li>
        <li>
          <strong>Email and payment details</strong>, collected by Stripe at checkout. We receive your email and the
          payment status, never your card number. We use the email to send you the links to your videos.
        </li>
        <li>
          <strong>A hashed (irreversible) version of your IP address</strong>, to limit abuse of free previews. Legal
          basis: our legitimate interest in preventing abuse.
        </li>
      </ul>

      <h2>3. How long we keep it</h2>
      <ul>
        <li>
          <strong>Face photos: we never store them.</strong> They are sent to the AI model to make your preview and are
          not saved on our servers or in our database. That is why we ask for them again if you want to change a preview
          after reloading the page. To make the preview, they are uploaded to the temporary storage of our AI provider,
          Higgsfield, which keeps and deletes them under its own policy.
        </li>
        <li>
          <strong>Previews of unpaid drafts:</strong> deleted after 48 hours.
        </li>
        <li>
          <strong>Paid videos, their previews and share links: 30 days</strong> after generation. Then the files are
          deleted and the link stops working. Download any video you want to keep.
        </li>
        <li>
          <strong>Order records</strong> (email, names, message, amounts): kept as long as needed for support and our
          legal accounting obligations, or until you ask us to delete what the law allows.
        </li>
      </ul>

      <h2>4. Who processes it for us</h2>
      <ul>
        <li><strong>Higgsfield</strong> (USA): receives your photos to create your free preview, and your approved preview to create the video.</li>
        <li><strong>ByteDance</strong>: its Seedream model, run through Higgsfield, generates the preview.</li>
        <li><strong>Kuaishou</strong> (China): its Kling video model, run through Higgsfield, generates that video.</li>
        <li><strong>Vercel</strong> (USA/EU): hosting and file storage (previews and videos).</li>
        <li><strong>Neon</strong> (USA): database.</li>
        <li><strong>Stripe</strong> (USA/EU): payments.</li>
        <li><strong>Resend</strong> (USA): sends the email with your video links.</li>
      </ul>
      <p>
        When data is transferred outside the EU/EEA, it is covered by the European Commission&apos;s Standard
        Contractual Clauses or an adequacy decision (such as the EU-US Data Privacy Framework).
      </p>

      <h2>5. Cookies and local storage</h2>
      <p>
        We use no advertising or analytics cookies. Your browser stores your unfinished cart locally (localStorage) so
        you don&apos;t lose your work. Stripe may set cookies on its checkout page for security and fraud prevention.
      </p>

      <h2>6. Your rights</h2>
      <p>
        You can ask to access, correct, delete or export your data, object to processing, or withdraw consent at any time.
        Withdrawing consent does not affect processing already done. Email{" "}
        <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a> with your order link. You can also complain to the Estonian
        Data Protection Inspectorate (<em>Andmekaitse Inspektsioon</em>) or your local data protection authority.
      </p>

      <h2>7. Children</h2>
      <p>
        The Service is not directed at children under 16. Photos of minors may only be uploaded by, or with the consent
        of, a parent or guardian.
      </p>

      <h2>8. Changes</h2>
      <p>We may update this policy and will change the date above when we do.</p>
    </LegalPage>
  );
}
