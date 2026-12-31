import { LEXORA_CONTACT as C, renderLexoraPage } from "./shell";

const body = `
<p class="note">Lexora Plus is an optional auto-renewable subscription: US$0.99 per month. It renews automatically unless you cancel at least 24 hours before the end of the current period in your Apple ID settings. Refunds are handled by Apple. Details in section 3a.</p>

<h2>1. Acceptance of Terms</h2>
<p>By creating an account or using the Lexora mobile app, you agree to these Terms of Service. If you do not agree, do not use the app.</p>

<h2>2. The Service</h2>
<p>Lexora lets you create playlists of word pairs (Column A + Column B), turns the text into speech using Google Cloud Text-to-Speech, can translate words using Google Cloud Translation, lets you test yourself (by typing or by answering aloud), and offers optional AI features powered by Google Gemini. The service is provided as-is, primarily for personal language learning. The app is free to use within the limits of the free plan; Lexora Plus is an optional paid subscription (section 3a).</p>

<h2>3. Your Account</h2>
<ul>
<li>You must be at least 13 years old to create an account.</li>
<li>You are responsible for the security of your credentials and for all activity on your account.</li>
<li>You may create an account using email, Google Sign-In, or Sign in with Apple. Do not share your account with others.</li>
</ul>

<h2>3a. Lexora Plus Subscription</h2>
<ul>
<li>Lexora Plus is an optional auto-renewable subscription sold through Apple&rsquo;s App Store. It costs US$0.99 per month (the price in your local currency may differ). The price and the period (1 month) are shown in the app before you buy; the price confirmed in the App Store purchase sheet applies.</li>
<li>Payment is charged to your Apple ID account at confirmation of purchase. The subscription renews automatically for the same period and price unless you cancel it at least 24 hours before the end of the current period. Your account is charged for renewal within 24 hours before the end of the current period.</li>
<li>You can manage or cancel the subscription in your Apple ID settings (Settings &rarr; your name &rarr; Subscriptions). Cancelling stops the next renewal; Plus stays active until the end of the period you paid for.</li>
<li>Refunds are handled by Apple under Apple&rsquo;s policies; request one at <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>. We cannot issue refunds for App Store purchases.</li>
<li>Deleting your Lexora account does not cancel the App Store subscription; cancel it in your Apple ID settings.</li>
<li>Plus features and free plan limits are described in the app (Profile &rarr; Your plan) and may change; we will tell you in the app before a change that reduces what a paid period includes takes effect. If the subscription ends, your saved content stays.</li>
<li>These Terms apply in addition to Apple&rsquo;s <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Licensed Application End User License Agreement</a>.</li>
</ul>

<h2>4. Your Content</h2>
<p>You keep ownership of the text (word pairs) and profile images you add to Lexora. By using the app you grant us a limited license to store, process, transmit, translate and generate audio from that text solely to operate the service for you.</p>
<p>You are responsible for the content you enter. You agree NOT to submit text that:</p>
<ul>
<li>Infringes third-party intellectual property.</li>
<li>Is illegal, harassing, hateful, or explicit.</li>
<li>Contains personal data of others without their consent.</li>
<li>Attempts to abuse the text-to-speech, translation or AI services or spam their output.</li>
</ul>
<p>We may remove content that violates these terms without notice.</p>

<h2>5. Acceptable Use</h2>
<ul>
<li>Do not attempt to reverse-engineer, scrape, or circumvent access controls or plan limits.</li>
<li>Do not use the app for any commercial resale of the generated audio.</li>
<li>Do not overload the service with automated requests.</li>
<li>Do not use the app to violate any law or third-party rights.</li>
</ul>

<h2>5a. AI Features</h2>
<p>AI features (AI lists, Explain with AI, AI check of answers) are optional, need your consent in the app, and use Google Gemini through Google&rsquo;s Vertex AI. AI output can be wrong or incomplete: review it before you save or rely on it. You are responsible for what you save.</p>

<h2>6. Third-Party Services</h2>
<p>The app relies on Supabase (authentication, database and storage), Google Cloud Text-to-Speech (audio), Google Cloud Translation (translation), Google Gemini via Vertex AI (optional AI features), Firebase Crashlytics (crash reports) and Apple (App Store payments, speech recognition). Their terms and privacy policies also apply to your use of Lexora.</p>

<h2>7. Account Deletion</h2>
<p>You can delete your account at any time from Profile &rarr; Delete Account. Deletion is permanent and removes your playlists, word pairs, generated audio, subscription status, usage counts and profile information from our systems, usually within 24 hours. Deleting your account does not cancel an App Store subscription (see section 3a).</p>

<h2>8. Availability &amp; Changes</h2>
<p>We may modify, suspend, or discontinue features at any time. We aim to keep the service running but make no uptime guarantees. Material changes to these Terms will be highlighted in the app or by email.</p>

<h2>9. Disclaimer of Warranties</h2>
<p class="caps">LEXORA IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING (WITHOUT LIMITATION) WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.</p>

<h2>10. Limitation of Liability</h2>
<p class="caps">TO THE MAXIMUM EXTENT PERMITTED BY LAW, LEXORA AND ITS OPERATORS WILL NOT BE LIABLE FOR INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF DATA, REVENUE, OR PROFITS, ARISING OUT OF YOUR USE OF THE APP.</p>

<h2>11. Termination</h2>
<p>We may suspend or terminate your access to the app if you violate these Terms. You may terminate your use of the app at any time by deleting your account.</p>

<h2>12. Governing Law</h2>
<p>These Terms are governed by the laws of Ukraine, without regard to conflict-of-law rules. Nothing here limits any mandatory consumer-protection rights you have in your country of residence.</p>

<h2>13. Contact</h2>
<p>Questions: <a href="mailto:${C}">${C}</a>. See also our <a href="/lexora/privacy">Privacy Policy</a>.</p>
`;

export const termsHtml = renderLexoraPage({
  title: "Terms of Service · Lexora",
  description:
    "Terms of Service for Lexora, the audio vocabulary app, including the Lexora Plus subscription.",
  path: "/lexora/terms",
  heading: "Terms of Service",
  body,
});
