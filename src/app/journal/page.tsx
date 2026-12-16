import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { categoryLabel, getJournalPostsByCategory, JournalPost } from '@/lib/journal';
import { absoluteUrl } from '@/lib/site';

const TITLE = 'The Journal — Gift Guides & City Stories | CuratedCities';
const DESCRIPTION =
  'Gift guides and city stories from CuratedCities: the authentic treasures worth bringing home from Paris, New York, Tokyo, London, Barcelona, Berlin and China.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: absoluteUrl('/journal'),
  },
  openGraph: {
    type: 'website',
    title: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl('/journal'),
    siteName: 'CuratedCities',
  },
};

const PostCard = ({ post }: { post: JournalPost }) => (
  <Link
    href={`/journal/${post.slug}`}
    className="group flex flex-col justify-between h-full bg-white border border-midnight-blue/10 hover:border-champagne-gold transition-colors p-8"
  >
    <div>
      <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.25em] text-warm-gray font-body mb-5">
        <span className="text-champagne-gold">{post.city}</span>
        <span aria-hidden="true">·</span>
        <span>{post.readingTime} min read</span>
      </div>
      <h3 className="font-heading text-2xl text-midnight-blue leading-snug mb-4 group-hover:text-champagne-gold transition-colors">
        {post.title}
      </h3>
      <p className="font-body text-slate-600 leading-relaxed">{post.description}</p>
    </div>
    <span className="mt-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-midnight-blue group-hover:text-champagne-gold transition-colors">
      Read the story <span aria-hidden="true">→</span>
    </span>
  </Link>
);

const Section = ({
  title,
  intro,
  posts,
}: {
  title: string;
  intro: string;
  posts: JournalPost[];
}) => (
  <section className="mb-24 last:mb-0">
    <div className="mb-10">
      <h2 className="font-heading text-3xl md:text-4xl text-midnight-blue inline-block border-b-2 border-champagne-gold pb-2">
        {title}
      </h2>
      <p className="font-body text-slate-600 mt-4 max-w-2xl leading-relaxed">{intro}</p>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  </section>
);

export default function JournalPage() {
  const giftGuides = getJournalPostsByCategory('gift-guides');
  const cityStories = getJournalPostsByCategory('city-stories');

  return (
    <div className="flex flex-col min-h-screen bg-soft-ivory">
      <Header />

      <main className="flex-grow">
        <div className="bg-midnight-blue text-white py-20 px-[5%] text-center">
          <p className="font-body text-xs uppercase tracking-[0.4em] text-champagne-gold mb-5">The Journal</p>
          <h1 className="font-heading text-4xl md:text-6xl mb-6">Stories Behind the Gifts</h1>
          <p className="font-body text-lg md:text-xl text-white/80 max-w-2xl mx-auto leading-relaxed">
            Gift guides for the cities we love, and the stories that make their treasures worth carrying home.
          </p>
        </div>

        <div className="py-20 px-[5%] max-w-7xl mx-auto">
          <Section
            title={categoryLabel('gift-guides')}
            intro="City-by-city buying guides: what to bring home, why it matters, and what it should cost."
            posts={giftGuides}
          />
          <Section
            title={categoryLabel('city-stories')}
            intro="Longer reads on what gives a city its character — and how that character ends up in its gifts."
            posts={cityStories}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
