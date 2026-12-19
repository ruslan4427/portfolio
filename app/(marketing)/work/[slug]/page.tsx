import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArtifactList } from "@/components/case-study/ArtifactList";
import { BuildTimeline } from "@/components/case-study/BuildTimeline";
import { CaseNav } from "@/components/case-study/CaseNav";
import { CaseReader, LensControls } from "@/components/case-study/CaseReader";
import { ChapterRail } from "@/components/case-study/ChapterRail";
import { PodcastCompanion } from "@/components/case-study/PodcastCompanion";
import { DevlogRefs } from "@/components/case-study/DevlogRefs";
import { GlanceBento } from "@/components/case-study/GlanceBento";
import { LensCTA } from "@/components/case-study/LensCTA";
import { LensHeadline, LensStats } from "@/components/case-study/LensHero";
import { TokenScorecardHero } from "@/components/case-study/TokenScorecardHero";
import { BackToWork } from "@/components/layout/BackToWork";
import { CaseStudyBody } from "@/components/mdx/CaseStudyBody";
import { BlogReadTracker } from "@/components/analytics/BlogReadTracker";
import { MaskReveal } from "@/components/ui/MaskReveal";
import { Reveal } from "@/components/ui/Reveal";
import { caseLenses } from "@/content/case-lenses";
import { getCaseStudy } from "@/content/case-studies";
import { podcasts } from "@/content/case-studies/podcasts";
import { projects } from "@/content/projects";
import { extractChapters } from "@/lib/rehype-case-sections";

type Params = { slug: string };

// Unknown slugs are a real 404. Without this, notFound() inside the
// streamed page (loading.tsx) answered 200 + noindex, a soft 404 (spec 34).
export const dynamicParams = false;

export async function generateStaticParams(): Promise<Params[]> {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  if (!study) return {};
  const { title: h1, tagline, seoTitle, seoDescription } = study.frontmatter;
  const title = seoTitle ?? h1;
  const description = seoDescription ?? tagline;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
    },
  };
}

const BODY_ID = "case-body";

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const study = await getCaseStudy(slug);
  const lensData = caseLenses[slug];
  if (!study || !lensData) notFound();
  const { frontmatter, source } = study;
  const project = projects.find((p) => p.slug === slug);
  const chapters = extractChapters(source);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: frontmatter.title,
    description: frontmatter.tagline,
    datePublished: frontmatter.publishedAt,
    author: {
      "@type": "Person",
      name: "Ruslan Hrekov",
      url: "https://hrekov.dev",
    },
    keywords: frontmatter.stack,
    url: `https://hrekov.dev/work/${frontmatter.slug}`,
    mainEntityOfPage: `https://hrekov.dev/work/${frontmatter.slug}`,
  };

  const longTitle = frontmatter.title.length > 18;
  const hasMakingOf =
    frontmatter.tokenScorecard ||
    frontmatter.supportingArtifacts?.length ||
    frontmatter.devlogRefs?.length;

  return (
    <main id="main" className="relative min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <BackToWork />
      <CaseReader slug={slug} className="px-[var(--gutter)]">
        <article data-slug={frontmatter.slug} className="mx-auto flex max-w-[var(--content-max)] flex-col">
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-3 pt-28">
            <LensControls />
          </div>

          <header className="flex flex-wrap items-end gap-x-14 gap-y-10 pt-16 pb-12">
            <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-sans text-[length:var(--type-caption)] text-[color:var(--ink-muted)]">
                {project && (
                  <>
                    <span>
                      Case {project.index} of {String(projects.length).padStart(2, "0")}
                    </span>
                    <span aria-hidden>·</span>
                  </>
                )}
                <span>{frontmatter.role}</span>
                <span aria-hidden>·</span>
                <span>{frontmatter.year}</span>
                <span aria-hidden>·</span>
                <span>{frontmatter.readingTime} min full read</span>
                <span className="rounded-[var(--radius-pill)] border border-[color:var(--outline)] px-2.5 py-0.5 text-[color:var(--ink-primary)]">
                  {lensData.statusLabel}
                </span>
              </div>
              <div className="flex items-center gap-[clamp(12px,2vw,24px)]">
                {frontmatter.appStore && (
                  <a
                    href={frontmatter.appStore.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={frontmatter.appStore.label}
                    title={frontmatter.appStore.label}
                    data-track-location="case-app-icon"
                    className="group relative shrink-0 transition hover:-translate-y-0.5 focus-visible:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--ink-primary)]"
                    style={{ borderRadius: "22.5%" }}
                  >
                    <Image
                      src={frontmatter.appStore.icon}
                      alt=""
                      width={112}
                      height={112}
                      priority
                      className="h-[clamp(56px,7.5vw,112px)] w-[clamp(56px,7.5vw,112px)] shadow-[0_6px_20px_rgba(17,17,17,0.18)]"
                      style={{ borderRadius: "22.5%" }}
                    />
                    <span aria-hidden className="absolute -right-2 -top-2 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] text-sm text-[color:var(--ink-primary)] shadow-sm transition group-hover:scale-110">↗</span>
                  </a>
                )}
                <h1
                  className={`font-serif leading-[0.95] text-[color:var(--ink-primary)] ${
                    longTitle
                      ? "max-w-[16ch] text-[length:var(--type-display-l)]"
                      : "text-[length:var(--type-display-xl)]"
                  }`}
                >
                  <MaskReveal mode="mount" delay={0.1}>
                    {frontmatter.title}
                  </MaskReveal>
                </h1>
              </div>
              <LensHeadline data={lensData} />
            </div>
            <div className="min-w-0 flex-[1_1_340px]">
              <LensStats data={lensData} />
            </div>
          </header>

          {frontmatter.heroCompare ? (
            <Reveal delay={0.1} className="pb-12">
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                {frontmatter.heroCompare.map((h, i) => (
                  <figure key={h.src} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)]">
                    <Image
                      src={h.src}
                      alt={h.alt}
                      fill
                      sizes="(min-width: 1200px) 600px, (min-width: 640px) 46vw, 92vw"
                      priority={i === 0}
                      className="object-cover object-[68%_50%]"
                    />
                    {h.icon && (
                      <Image
                        src={h.icon}
                        alt=""
                        width={64}
                        height={64}
                        className="absolute left-4 top-4 h-12 w-12 shadow-[0_4px_14px_rgba(0,0,0,0.45)] sm:h-14 sm:w-14"
                        style={{ borderRadius: "22.5%" }}
                      />
                    )}
                    <figcaption className="absolute bottom-4 left-4 rounded-[var(--radius-pill)] bg-[color:var(--bg-elevated)]/90 px-3 py-1 text-sm font-medium text-[color:var(--ink-primary)] backdrop-blur-sm">
                      {h.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </Reveal>
          ) : frontmatter.heroImage && (
            <Reveal delay={0.1} className="pb-12">
              <figure className="relative aspect-[16/7] overflow-hidden rounded-[var(--radius-card)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)]">
                <Image
                  src={frontmatter.heroImage.src}
                  alt={frontmatter.heroImage.alt}
                  fill
                  sizes="(min-width: 1200px) 1200px, 92vw"
                  priority
                  className="object-cover"
                />
              </figure>
            </Reveal>
          )}

          <div className="pb-16">
            <GlanceBento
              glance={lensData.glance}
              stack={frontmatter.stack}
              scorecard={frontmatter.tokenScorecard}
            />
          </div>

          <div className="grid grid-cols-1 gap-x-14 gap-y-8 border-t border-[color:var(--hairline)] pt-16 lg:grid-cols-[var(--rail-w)_minmax(0,1fr)]">
            <ChapterRail chapters={chapters} />
            <div id={BODY_ID} className="min-w-0 max-w-[720px]">
              {frontmatter.recruiterSummary && (
                <div className="mb-10 rounded-[var(--radius-card)] border border-[color:var(--hairline)] bg-[color:var(--bg-elevated)] p-7">
                  <h2 className="font-sans text-[length:var(--type-caption)] text-[color:var(--ink-muted)]">
                    In short
                  </h2>
                  <div className="mt-3 space-y-4 text-[length:var(--type-small)] leading-[1.7] text-[color:var(--ink-body)]">
                    {frontmatter.recruiterSummary
                      .trim()
                      .split(/\n{2,}/)
                      .map((para, i) => (
                        <p key={`summary-${i}`}>{para.trim()}</p>
                      ))}
                  </div>
                </div>
              )}
              <CaseStudyBody source={source} />
              <BlogReadTracker slug={frontmatter.slug} event="case_read_complete" />
            </div>
          </div>

          {hasMakingOf && (
            <section
              id="how-it-was-made"
              aria-labelledby="how-it-was-made-heading"
              className="mt-16 scroll-mt-24 border-t border-[color:var(--hairline)] pt-16 lg:pl-[calc(var(--rail-w)+56px)]"
            >
              <div className="flex max-w-[720px] flex-col gap-8">
                <div className="flex flex-col gap-2">
                  <p className="font-sans text-[length:var(--type-caption)] text-[color:var(--ink-muted)]">
                    Receipts
                  </p>
                  <h2
                    id="how-it-was-made-heading"
                    className="font-serif text-[length:var(--type-display-m)] leading-[1.02] text-[color:var(--ink-primary)]"
                  >
                    How it was made
                  </h2>
                </div>
                {frontmatter.tokenScorecard && (
                  <TokenScorecardHero scorecard={frontmatter.tokenScorecard} />
                )}
                {frontmatter.tokenScorecard?.phases && (
                  <BuildTimeline slug={frontmatter.slug} phases={frontmatter.tokenScorecard.phases} />
                )}
                {frontmatter.supportingArtifacts && frontmatter.supportingArtifacts.length > 0 && (
                  <ArtifactList artifacts={frontmatter.supportingArtifacts} />
                )}
                {frontmatter.devlogRefs && frontmatter.devlogRefs.length > 0 && (
                  <DevlogRefs refs={frontmatter.devlogRefs} />
                )}
              </div>
            </section>
          )}

          <div className="flex flex-col gap-4 pt-20 pb-32">
            <LensCTA data={lensData} title={project?.name ?? frontmatter.title} />
            <CaseNav slug={slug} />
          </div>
        </article>
      </CaseReader>
      {podcasts[slug] && <PodcastCompanion podcast={podcasts[slug]} />}
    </main>
  );
}
