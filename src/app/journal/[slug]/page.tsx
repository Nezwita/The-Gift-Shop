import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { categoryLabel, getJournalPost, getJournalPosts } from '@/lib/journal';
import { absoluteUrl } from '@/lib/site';

interface Props {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getJournalPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getJournalPost(slug);

  if (!post) {
    return { title: 'Story Not Found | CuratedCities' };
  }

  const url = absoluteUrl(`/journal/${post.slug}`);

  return {
    title: post.metaTitle,
    description: post.description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      title: post.metaTitle,
      description: post.description,
      url,
      siteName: 'CuratedCities',
      ...(post.lastUpdated ? { publishedTime: post.lastUpdated, modifiedTime: post.lastUpdated } : {}),
    },
  };
}

export default async function JournalArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = getJournalPost(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-soft-ivory">
      <Header />

      <main className="flex-grow">
        <div className="bg-midnight-blue text-white py-16 px-[5%]">
          <div className="max-w-3xl mx-auto">
            <Link
              href="/journal"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-champagne-gold hover:text-white transition-colors mb-8"
            >
              <span aria-hidden="true">←</span> Back to the Journal
            </Link>
            <p className="font-body text-xs uppercase tracking-[0.35em] text-champagne-gold mb-5">
              {categoryLabel(post.category)}
            </p>
            <h1 className="font-heading text-3xl md:text-5xl leading-tight mb-6">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-3 font-body text-xs uppercase tracking-[0.2em] text-white/60">
              <span>{post.city}</span>
              <span aria-hidden="true">·</span>
              <span>{post.readingTime} min read</span>
              {post.lastUpdated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {post.lastUpdated}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <article className="py-16 md:py-20 px-[5%]">
          <div className="max-w-2xl mx-auto">
            <div
              className="journal-prose font-body text-slate-black"
              dangerouslySetInnerHTML={{ __html: post.html }}
            />

            <div className="mt-16 pt-8 border-t border-midnight-blue/10">
              <Link
                href="/journal"
                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-midnight-blue hover:text-champagne-gold transition-colors"
              >
                <span aria-hidden="true">←</span> Back to the Journal
              </Link>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
