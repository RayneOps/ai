import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import {
  DUPLICATE_WINDOW_MINUTES,
  LEGAL_LAST_UPDATED,
  MAX_BODY_KILOBYTES,
  MIN_FILL_SECONDS,
  RATE_LIMIT_MAX_REQUESTS,
  RATE_LIMIT_RECORD_MAX_MINUTES,
  RATE_LIMIT_WINDOW_MINUTES,
} from "@/lib/config/legal";
import { BUSINESS_EMAIL, WHATSAPP_URL } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

const PATH = "/legal";

export const metadata: Metadata = buildPageMetadata({
  title: "Legal: Privacy, Terms and Cookies",
  description:
    "How RayneOps handles enquiry information, the terms for using this website, how browser storage is used, and how to make a privacy request.",
  path: PATH,
});

/*
 * Every statement here must stay true to the code:
 *  - enquiry handling: src/lib/enquiry/process.ts, src/app/api/enquiry/route.ts
 *  - email delivery:   src/lib/email/transactional.ts, src/lib/email/enquiry-templates.ts
 *  - rate limiting:    src/lib/rate-limit.ts
 *  - browser storage:  checked in e2e/legal.spec.ts
 */

const mail = <a href={`mailto:${BUSINESS_EMAIL}`}>Email us</a>;
const privacyMail = <a href={`mailto:${BUSINESS_EMAIL}?subject=Privacy%20request`}>Privacy enquiries</a>;

const TOC = [
  { href: "#privacy", label: "Privacy" },
  { href: "#terms", label: "Terms" },
  { href: "#cookies", label: "Cookies and browser storage" },
  { href: "#data-requests", label: "Data requests" },
];

function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="legal-table" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LegalPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Legal", href: PATH },
        ]}
      />
      <div className="mx-auto max-w-3xl py-10">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-fg sm:text-5xl">Legal</h1>
        <p className="mt-4 text-sm text-fg-muted">Last updated {LEGAL_LAST_UPDATED}</p>

        <div className="legal-prose mt-6">
          <p>
            This website, ai.rayneops.dev, is operated by <strong>RayneOps</strong>, an unregistered business brand operating in Nigeria. In this
            page, &ldquo;RayneOps&rdquo;, &ldquo;we&rdquo; and &ldquo;us&rdquo; mean RayneOps as the operator of this website. Questions about this
            page: {mail}.
          </p>
        </div>

        <nav aria-label="On this page" className="mt-8 rounded-xl border border-border bg-surface p-5">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {TOC.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="font-medium text-accent underline underline-offset-4">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="legal-prose mt-12">
          <section id="privacy">
            <h2>Privacy</h2>
            <p>This section explains what personal information RayneOps handles through this website, why, who else is involved, and how long it is kept.</p>

            <h3>Information you give us in the enquiry form</h3>
            <Table
              caption="Enquiry form fields"
              head={["Field", "Required?", "Why we ask"]}
              rows={[
                ["Name", "Required", "To address you and identify your enquiry"],
                ["Email address", "Required", "To reply to you and send one confirmation email"],
                ["Organization", "Optional", "To understand who the enquiry is from"],
                ["Service interest", "Required", "Chosen from a fixed list, to prepare our reply"],
                ["Project description", "Required", "To understand what you need. Free text"],
                ["Current tools", "Optional", "To judge what is technically possible"],
                ["Timeline", "Optional", "To plan a realistic response"],
                ["WhatsApp or phone", "Optional", "To reach you that way, if you prefer it"],
                ["Privacy acknowledgement", "Required", "Confirms you have seen this notice. It is not consent to marketing"],
              ]}
            />
            <p>
              Please do not include passwords, confidential documents, sensitive personal information, or information about other people that we
              do not need to answer your enquiry. If you contact us directly by email or WhatsApp, we receive whatever you send that way.
            </p>

            <h3>Technical and security information</h3>
            <ul>
              <li>
                <strong>IP address.</strong> Used to limit repeated submissions. It is converted into a keyed one-way hash (HMAC) before storage, so
                our rate-limiting store never holds the address itself. A hash of this kind can still be personal information, and we treat it as such.
              </li>
              <li>
                <strong>Email address and submission fingerprint.</strong> Keyed one-way hashes are used to limit confirmation emails to one address
                and to recognize an identical enquiry sent twice.
              </li>
              <li>
                <strong>Time spent on the form.</strong> Measured in your browser and sent with the enquiry. Forms completed in under {MIN_FILL_SECONDS}{" "}
                seconds are treated as automated. It is not included in any email.
              </li>
              <li>
                <strong>Spam-trap field.</strong> The form has a hidden field people do not see. Submissions that fill it in are discarded.
              </li>
              <li>
                <strong>Request information.</strong> Our hosting provider processes information such as IP address, browser details, the page
                requested and the time, to deliver pages and keep the service secure.
              </li>
            </ul>

            <h3>How we use information</h3>
            <p>
              We use this information to read and respond to your enquiry, send one confirmation email, assess whether and how we can help, protect
              the website from spam and abuse, keep a reasonable record of business correspondence, and comply with legal obligations. We do not
              sell personal information, use it for advertising, or add you to a marketing list.
            </p>
            <p>
              Automated spam checks can stop a submission from being delivered. They make no other decision about you. If you think a genuine
              enquiry was blocked: {mail}.
            </p>

            <h3 id="service-providers">Service providers</h3>
            <Table
              caption="Service providers"
              head={["Provider", "Role", "Information involved"]}
              rows={[
                [
                  "Brevo",
                  "Sends the enquiry notification to our inbox and the confirmation email to you.",
                  "The content of the notification, your email address for the confirmation, and delivery records. Depending on account settings, Brevo may record whether an email was delivered, opened or clicked. This website does not create a Brevo contact from an enquiry.",
                ],
                [
                  "Upstash",
                  "Holds short-lived rate-limiting and duplicate-detection records.",
                  `Keyed one-way hashes of your IP address, email address and enquiry. Never the IP address itself, and no enquiry text.`,
                ],
                ["Google (Gmail)", "Hosts the RayneOps inbox that receives enquiries and our replies.", "The notification email and any later correspondence."],
                [
                  "Vercel",
                  "Hosts this website and runs the code that processes the enquiry form.",
                  "Request information, and the content of an enquiry while it is being processed. Our code does not log enquiry contents.",
                ],
                ["WhatsApp (Meta)", "Carries messages only if you choose to contact us on WhatsApp.", "Your number and the messages you send."],
              ]}
            />
            <p>
              These providers operate internationally, so information may be processed in countries other than the one you live in. They may keep
              operational, security and delivery logs under their own terms.
            </p>

            <h3>How long information is kept</h3>
            <ul>
              <li>
                <strong>Rate-limiting and duplicate-detection records</strong> expire automatically in Upstash, within about {RATE_LIMIT_RECORD_MAX_MINUTES}{" "}
                minutes and {DUPLICATE_WINDOW_MINUTES} minutes respectively.
              </li>
              <li>
                <strong>Enquiry emails and correspondence</strong> are kept in the RayneOps inbox for as long as they are needed to deal with your
                enquiry, any resulting project, and reasonable business and legal record-keeping. We have not set a fixed period.
              </li>
              <li>
                <strong>Provider logs</strong> are kept for the periods each provider and our account settings determine.
              </li>
            </ul>

            <h3>Security</h3>
            <p>
              This website uses encrypted connections, validates every submission on the server, limits submissions to {MAX_BODY_KILOBYTES} KB and to{" "}
              {RATE_LIMIT_MAX_REQUESTS} per {RATE_LIMIT_WINDOW_MINUTES} minutes from one connection, rejects forms posted from other websites, and keeps
              API keys on the server. If our abuse protection is unavailable, the form stops accepting enquiries and asks you to email us instead.
              Enquiries are not stored in a website database. No method of transmission or storage is completely secure.
            </p>

            <h3>Children</h3>
            <p>This website is intended for businesses and professionals. It is not directed at children. If you believe a child has submitted information, tell us and we will delete it: {mail}.</p>

            <h3>Changes to this notice</h3>
            <p>We may update this page when our practices, providers or legal requirements change. The date at the top shows when it last changed.</p>
          </section>

          <section id="terms">
            <h2>Terms</h2>
            <p>
              These terms apply to your use of this website, which RayneOps operates as described at the top of this page. By using it, you agree to
              them. If you do not agree, please do not use it. The website
              describes the services RayneOps offers and lets you send an enquiry. It does not provide user accounts, software access, online
              purchases or payments.
            </p>

            <h3>Service descriptions and examples</h3>
            <p>
              Descriptions on this website are general, and the content and scope of any engagement are agreed individually. We may decline an
              enquiry at our discretion. Workflows and scenarios marked as illustrative are examples. They are not case studies of real clients and
              do not describe delivered projects or results. Content on this website is not legal, financial, tax or other professional advice.
            </p>

            <h3>No promise of business results</h3>
            <p>
              RayneOps does not promise any particular business outcome from using this website or our services, including the number or quality of
              leads, meetings, conversions, pipeline value, revenue, cost savings or return on investment. Results depend on many factors outside our
              control.
            </p>

            <h3>Enquiries do not create an engagement</h3>
            <p>
              Sending an enquiry, receiving our reply or having a discovery conversation does not create a contract or client relationship, and does
              not commit either party. Paid services are provided only under a separate written agreement, which takes precedence over these terms
              for that engagement.
            </p>

            <h3>Information you submit</h3>
            <p>
              You confirm that what you submit is accurate to the best of your knowledge and that you are entitled to share it. You keep any rights
              you have in it, and you allow us to use it to consider and respond to your enquiry.
            </p>

            <h3>Acceptable use</h3>
            <p>You must not:</p>
            <ul>
              <li>use this website for any unlawful, fraudulent or harmful purpose;</li>
              <li>submit spam, automated enquiries, or enquiries in someone else&rsquo;s name without permission;</li>
              <li>attempt to bypass rate limits, spam protection or other security measures;</li>
              <li>probe, scan or test the website&rsquo;s vulnerability without our written permission; or</li>
              <li>introduce malware, interfere with the website&rsquo;s operation, or scrape it in a way that places an unreasonable load on it.</li>
            </ul>
            <p>If you believe you have found a security issue, please tell us: {mail}.</p>

            <h3>Intellectual property</h3>
            <p>
              The website&rsquo;s text, design, diagrams and the RayneOps name and logo belong to RayneOps or its licensors. You may view and share
              pages for your own information. You may not otherwise copy or use them, including to suggest an endorsement or affiliation, without our
              written permission.
            </p>

            <h3>Third-party services and links</h3>
            <p>This website relies on the providers listed above and may link to other websites. We are not responsible for websites we do not control.</p>

            <h3>Availability and liability</h3>
            <p>
              We may change, suspend or withdraw the website at any time. To the extent permitted by law, it is provided &ldquo;as is&rdquo; without
              warranties, and RayneOps is not liable for indirect or consequential loss, or for loss of profits, revenue, business or data, arising from
              your use of it. Nothing here limits liability that cannot be limited under applicable law. Continued use after an update means you accept
              the updated terms.
            </p>
          </section>

          <section id="cookies">
            <h2>Cookies and browser storage</h2>
            <p>
              This website&rsquo;s own code does not set cookies and does not write to your browser&rsquo;s local storage or session storage. It loads no
              analytics, advertising trackers or third-party scripts, and its fonts are served from this domain, so there is no cookie banner.
            </p>
            <Table
              caption="Cookies and similar technologies"
              head={["Category", "Used?", "Notes"]}
              rows={[
                ["Analytics or advertising cookies", "No", "No analytics or advertising service is installed."],
                ["Cookies set by this website's code", "No", "The website and enquiry form work without them."],
                ["Local storage and session storage", "No", "This website's code does not write to them."],
                ["Temporary page memory", "Yes", "The enquiry form keeps the time you opened it in page memory, to detect automated submissions. It is discarded when you leave the page."],
                [
                  "Hosting security cookie",
                  "Only if triggered",
                  "If Vercel's automated security protections are activated, for example to challenge suspected malicious traffic, Vercel may set a strictly necessary security cookie.",
                ],
              ]}
            />
            <p>
              Earlier versions of this website stored a cookie named <strong>rayneops_consent</strong> recording your cookie choice, for up to 180 days, and
              a browser storage entry named <strong>theme</strong> recording your light or dark preference. If you visited before this version, they
              may still be in your browser. This website no longer reads or sets them, and you can delete them in your browser settings.
            </p>
            <p>If we add analytics or any other non-essential technology, we will update this page first and, where the law requires it, ask for your consent.</p>
          </section>

          <section id="data-requests">
            <h2>Data requests</h2>
            <p>Depending on where you live and the law that applies, you may have the right to:</p>
            <ul>
              <li>ask whether we hold personal information about you, and request a copy;</li>
              <li>ask us to correct or delete it;</li>
              <li>object to, or ask us to restrict, certain processing;</li>
              <li>withdraw consent where we rely on it; and</li>
              <li>complain to a data-protection regulator.</li>
            </ul>

            <h3>Making a request</h3>
            <ol>
              <li>Write to us using this link, which fills in the subject line &ldquo;Privacy request&rdquo;: {privacyMail}.</li>
              <li>Tell us what you would like us to do, and the email address you used with us.</li>
              <li>We may ask you to confirm your identity, so that we do not disclose or delete someone else&rsquo;s information.</li>
              <li>We will handle your request in line with the law that applies to it.</li>
            </ol>
            <p>We do not charge for reasonable requests.</p>

            <h3>Contact</h3>
            <p>
              {mail} or message us on{" "}
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              . To send a project enquiry, use the <Link href="/contact">contact page</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
