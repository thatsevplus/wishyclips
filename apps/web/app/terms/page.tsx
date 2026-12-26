import type { Metadata } from "next";
import Link from "next/link";
import { BUNDLE_LIST, formatPrice } from "@bestwishes/shared";
import { CompanyBlock, LegalPage } from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of Service (CGU) — wishyclips" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service (CGU)">
      <p>
        These Terms of Service (&quot;Terms&quot;, or <em>Conditions Générales d&apos;Utilisation</em>) govern your use
        of {LEGAL.brand} (the &quot;Service&quot;). By using the Service or placing an order, you accept these Terms.
      </p>

      <h2>1. Who we are</h2>
      <CompanyBlock />

      <h2>2. The Service</h2>
      <p>
        {LEGAL.brand} lets you create short AI-generated New Year video greetings from two face photos, a
        scene and a style you choose. Preview images are generated with Seedream (ByteDance) through Higgsfield, and
        videos with Kling (Kuaishou) through Higgsfield. You share them yourself, by link or download.
      </p>

      <h2>3. Free preview, then payment</h2>
      <ul>
        <li>
          Before you pay, you get a <strong>free still image preview</strong> of each video. It shows the scene, the
          style and how the two people will look. A limited number of free preview regenerations is available per video.
        </li>
        <li>
          The preview is a still picture only. <strong>No video is generated until payment is confirmed.</strong>
        </li>
        <li>
          The paid video is animated from the exact preview image you approved. Its sound is AI-generated: fireworks,
          festive ambience and the two people cheering &ldquo;Happy New Year&rdquo;, with a Happy New Year title. Your own message is sent as text with the link. Motion,
          expressions, lettering and audio are AI-generated and may vary.
        </li>
      </ul>

      <h2>4. Prices and payment</h2>
      <p>
        Current prices:{" "}
        {BUNDLE_LIST.map((b) => `${b.label} ${formatPrice(b.priceCents)}`).join(", ")}. Prices are shown in US dollars at checkout, including any
        applicable taxes shown there. Payment is processed securely by Stripe. We never see or store your card details.
      </p>

      <h2>5. No refund once a video is generated</h2>
      <p>
        <strong>
          Everything is designed so that you can check the rendering before paying. Once you pay, generation starts
          immediately and the videos are personalized digital content made just for you. For this reason, no refund
          is possible after a video has been generated.
        </strong>
      </p>
      <p>
        If you are a consumer in the European Union, you normally have a 14-day right of withdrawal for online
        purchases. At checkout, you expressly ask us to start generating your videos immediately and acknowledge that
        you <strong>lose your right of withdrawal</strong> once generation has begun (Article 16(m) of Directive
        2011/83/EU).
      </p>
      <p>
        Each paid video includes <strong>one free redo</strong> from your order page while the video is available. The
        new take replaces the previous one.
      </p>
      <p>This does not affect your rights when the problem is on our side:</p>
      <ul>
        <li>If a video fails to generate or is technically broken (for example no video, corrupted file or no faces), we will regenerate it or refund that video.</li>
      </ul>
      <p>
        Dissatisfaction with an AI creative choice that matches the approved preview (for example a facial expression or
        a camera move) is not a defect. To report a problem, email <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>{" "}
        within 14 days with your order link.
      </p>

      <h2>6. Sending at midnight</h2>
      <p>
        You send your wishes yourself, from your own WhatsApp or any other app. We can email you a reminder 2 hours and
        10 minutes before midnight in your timezone, if you switch that on from your order page. Reminders are a
        convenience: email can be delayed, so we do not guarantee when they arrive. Scheduling inside WhatsApp is a
        WhatsApp feature that we do not control.
      </p>

      <h2>7. Your photos and content</h2>
      <ul>
        <li>
          You must only upload photos of yourself or of people who have <strong>given you permission</strong>. For anyone
          under 18, you need consent from a parent or guardian.
        </li>
        <li>
          You must not use the Service to create misleading, defamatory, sexual, hateful or harassing content. That
          includes content depicting public figures or impersonating anyone in order to deceive.
        </li>
        <li>
          You keep your rights in your photos. You give us a limited licence to process them only to provide the
          Service. See our <Link href="/privacy">Privacy policy</Link> for how long we keep them.
        </li>
        <li>
          You may use your generated videos for personal, non-commercial purposes. Videos are AI-generated and you should
          not present them as real footage.
        </li>
      </ul>
      <p>We may refuse or cancel any order that breaks these rules, without refund.</p>

      <h2>8. Share links</h2>
      <p>
        Each video has a private, unlisted link. Anyone with the link can watch it. <strong>The link and the video are
        available for 30 days</strong> after generation, then they are permanently deleted. Download your videos if you
        want to keep them. After payment we email you the links and the expiry date. You can ask us to delete a video
        earlier at <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>.
      </p>

      <h2>9. Liability</h2>
      <p>
        The Service is provided &quot;as is&quot;. To the extent permitted by law, our total liability for an order is
        limited to the amount you paid for it. Nothing in these Terms limits liability that cannot be limited by law,
        nor your mandatory rights as a consumer.
      </p>

      <h2>10. Changes</h2>
      <p>
        We may update these Terms. The version in force when you place an order applies to that order.
      </p>

      <h2>11. Applicable law</h2>
      <p>
        These Terms are governed by the laws of the Republic of Estonia. Disputes fall under the jurisdiction of the
        courts of Tallinn, Estonia, without prejudice to the mandatory consumer protection rules of your country of
        residence.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions? <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
      </p>
    </LegalPage>
  );
}
