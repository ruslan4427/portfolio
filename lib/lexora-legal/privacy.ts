import { LEXORA_CONTACT as C, renderLexoraPage } from "./shell";

const GCP = "https://cloud.google.com/terms/cloud-privacy-notice";

const body = `
<h2>1. Who We Are</h2>
<p>Lexora is a mobile application that lets you create playlists of word pairs, listen to them via text-to-speech audio, translate words, test yourself and use optional AI features. This Privacy Policy explains what data we collect, how we use it, and your rights.</p>
<p>Contact: <a href="mailto:${C}">${C}</a></p>

<h2>2. Data We Collect</h2>
<ul>
<li><strong>Account data:</strong> email address, display name, and an optional profile picture. Created when you sign up with email, Google, or Apple.</li>
<li><strong>Content you create:</strong> playlists, word pairs (Column A + Column B), playback settings, and language preferences you configure.</li>
<li><strong>Generated audio:</strong> audio files produced by Google Cloud Text-to-Speech from the text you enter. Stored so we do not re-generate identical audio on repeat playback.</li>
<li><strong>Subscription status:</strong> if you subscribe to Lexora Plus (US$0.99 per month, auto-renewing), we store the product, the end date of the current period, the environment and the original transaction ID that Apple gives us, to unlock Plus on your account. Apple handles the payment; we never see your card or Apple ID details.</li>
<li><strong>Usage counts:</strong> how many words, phrases and terms your account has, and how much audio, translation and AI you used this month, to apply plan limits and show them in Profile &rarr; Your plan.</li>
<li><strong>Voice answers in a test:</strong> if you answer aloud, Apple&rsquo;s speech recognition turns your voice into text. We do not record, store or upload audio. The text is compared with the answer on your device; only if you use the AI check (Lexora Plus) is the text sent to our server together with the expected answer.</li>
<li><strong>Crash data:</strong> crash reports and app version via Firebase Crashlytics, without your name or email, to fix bugs.</li>
</ul>
<p>We do NOT collect: location, contacts, audio recordings of your voice, or advertising IDs.</p>

<h2>3. How We Use Your Data</h2>
<ul>
<li>To create and maintain your account and let you sign in across devices.</li>
<li>To store the playlists and word pairs you create so they are available on your account.</li>
<li>To generate spoken audio and translations for the words you add, using Google Cloud.</li>
<li>To provide the audio playback, test and playlist features of the app.</li>
<li>To unlock Lexora Plus and apply free plan limits.</li>
<li>To provide the optional AI features you agree to (section 5).</li>
<li>To fix bugs and improve stability.</li>
</ul>
<p>We do NOT sell your data, use it for advertising, or share it for marketing purposes.</p>

<h2>4. Third-Party Services</h2>
<p>Lexora relies on the following processors to operate:</p>
<ul>
<li><strong>Supabase</strong> &mdash; hosts authentication, database (your playlists, word pairs, subscription status and usage counts), and file storage (generated audio + optional profile picture). See <a href="https://supabase.com/privacy">Supabase Privacy Policy</a>.</li>
<li><strong>Google Cloud Text-to-Speech</strong> &mdash; converts your text into spoken audio. The text you enter is sent to Google for synthesis. Voices are generated on Google&rsquo;s servers from the text of your words; you can pick a female or male voice in the app. See <a href="${GCP}">Google Cloud Privacy Notice</a>.</li>
<li><strong>Google Cloud Translation</strong> &mdash; when you ask the app to translate a word, the word and the chosen languages are sent to Google through our server. See <a href="${GCP}">Google Cloud Privacy Notice</a>.</li>
<li><strong>Google Gemini via Vertex AI</strong> &mdash; optional AI features (section 5).</li>
<li><strong>Firebase Crashlytics (Google)</strong> &mdash; crash reports.</li>
<li><strong>Apple</strong> &mdash; processes Lexora Plus payments (App Store) and may process speech for recognition, under Apple&rsquo;s own privacy policy. Our server checks your subscription with Apple&rsquo;s App Store Server API.</li>
<li><strong>Google Sign-In / Sign in with Apple</strong> &mdash; optional sign-in methods. When you choose them, the provider tells us your email + name so we can create your account.</li>
</ul>

<h2>5. AI Features (Google Gemini via Vertex AI)</h2>
<p>Lexora includes optional AI features: AI lists (a word list for a topic you describe), Explain with AI (a definition for a term) and, with Lexora Plus, an AI check of your answers in a test. These features use <strong>Google Gemini</strong> through Google&rsquo;s <strong>Vertex AI</strong> platform.</p>
<p><strong>What is sent to Google:</strong> depending on the feature, the topic or term you type, the current AI definition when you ask for another one, the playlist name, the languages, type and item count you choose, and, for the AI check in a test (Lexora Plus), your spoken answer as text together with the expected answer.</p>
<p><strong>What is NOT sent to Google:</strong> your name, email address, account identifier, voice audio, or any other content you have saved in the app.</p>
<p><strong>Routing:</strong> requests are relayed through our own secure backend (Supabase Edge Function) so that no Google credentials live on your device. Google may temporarily process the prompt to generate a response, subject to the <a href="${GCP}">Google Cloud Privacy Notice</a> and <a href="https://cloud.google.com/vertex-ai/docs/general/data-governance">Vertex AI Data Governance</a>.</p>
<p><strong>Consent:</strong> the first time you use an AI feature, Lexora shows a disclosure sheet describing what is sent and asks you to explicitly agree before any request is made. If you cancel, no data is sent and the feature stays disabled.</p>
<p><strong>Withdrawing consent:</strong> you can revoke your consent at any time in the app via <em>Profile &rarr; Reset AI Consent</em>. You will be prompted again the next time you try to use an AI feature. Using the app without ever using an AI feature means Google is never contacted for AI.</p>
<p><strong>Review before saving:</strong> AI output is shown to you for review and can be wrong; no AI-generated content is saved to your playlists unless you tap Save.</p>

<h2>6. Data Retention and Account Deletion</h2>
<p>We keep your account data and content for as long as your account is active. When you delete your account (Profile &rarr; Delete Account) we permanently delete: your profile, your playlists, your word pairs, and all audio generated for your content, usually within 24 hours.</p>
<p>Subscription status and usage counts are deleted together with your account. Deleting your account does not cancel an App Store subscription; cancel it in Settings &rarr; your name &rarr; Subscriptions at least 24 hours before the end of the current period. Refunds are handled by Apple.</p>
<p>You can also ask us to delete your account and data by email: <a href="mailto:${C}">${C}</a>.</p>

<h2>7. Your Rights</h2>
<ul>
<li><strong>Access &amp; portability:</strong> email <a href="mailto:${C}">${C}</a> to request an export.</li>
<li><strong>Correction:</strong> edit your profile and content directly in the app.</li>
<li><strong>Deletion:</strong> delete your account in-app (Profile &rarr; Delete Account), or email <a href="mailto:${C}">${C}</a>.</li>
<li><strong>Objection / withdrawal of consent:</strong> reset AI consent in the app, stop using the app, or delete your account.</li>
</ul>
<p>EU / EEA / UK residents have additional rights under GDPR / UK GDPR. Contact us at <a href="mailto:${C}">${C}</a> to exercise them.</p>

<h2>8. Data Security</h2>
<p>Data is transmitted over TLS. Authentication tokens are managed by Supabase. Passwords are never stored in plain text. Audio files are stored in Supabase Storage with access restricted to your account.</p>

<h2>9. Children</h2>
<p>Lexora is not directed at children under 13. If you believe a child has provided us personal data, contact <a href="mailto:${C}">${C}</a> and we will delete it.</p>

<h2>10. Changes to This Policy</h2>
<p>We may update this policy. Material changes will be highlighted in the app or by email. The date at the top of this page shows the last update.</p>

<h2>11. Contact</h2>
<p>Questions or requests: <a href="mailto:${C}">${C}</a>. See also our <a href="/lexora/terms">Terms of Service</a>, including the Lexora Plus subscription terms.</p>
`;

export const privacyHtml = renderLexoraPage({
  title: "Privacy Policy · Lexora",
  description:
    "Privacy Policy for Lexora, the audio vocabulary app: data, AI, translation, speech, Lexora Plus and account deletion.",
  path: "/lexora/privacy",
  heading: "Privacy Policy",
  body,
});
