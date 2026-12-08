import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import blogPostsData from '../data/blogPosts.json';

export interface BlogPostSection {
  heading: string;
  paragraphs: string[];
}

export interface BlogPostLink {
  label: string;
  to: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  updatedAt: string;
  readTime: string;
  author: string;
  coverImage: string;
  keywords: string[];
  sections: BlogPostSection[];
  relatedLinks: BlogPostLink[];
}

const blogPosts = blogPostsData as BlogPost[];
const BASE_URL = 'https://www.gearshop.ma';

interface BlogPageProps {
  onOpenQuote?: () => void;
}

export const BlogPage: React.FC<BlogPageProps> = ({ onOpenQuote }) => {
  const { slug } = useParams<{ slug?: string }>();
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');

  const categories = useMemo(
    () => ['Tous', ...Array.from(new Set(blogPosts.map((p) => p.category)))],
    []
  );

  const activePost = useMemo(
    () => (slug ? blogPosts.find((p) => p.slug === slug) : undefined),
    [slug]
  );

  const filteredPosts = useMemo(
    () =>
      selectedCategory === 'Tous'
        ? blogPosts
        : blogPosts.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  // Article Detail View (/blog/:slug)
  if (slug && activePost) {
    const canonicalUrl = `${BASE_URL}/blog/${activePost.slug}`;
    const articleSchema = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: activePost.title,
      description: activePost.metaDescription,
      image: [`${BASE_URL}${activePost.coverImage}`],
      datePublished: activePost.publishedAt,
      dateModified: activePost.updatedAt,
      author: {
        '@type': 'Organization',
        name: activePost.author,
        url: BASE_URL,
      },
      publisher: {
        '@type': 'Organization',
        name: 'GearShop Maroc',
        logo: {
          '@type': 'ImageObject',
          url: `${BASE_URL}/logo.png`,
        },
      },
      mainEntityOfPage: canonicalUrl,
    };

    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Accueil', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog & Guides', item: `${BASE_URL}/blog` },
        { '@type': 'ListItem', position: 3, name: activePost.title, item: canonicalUrl },
      ],
    };

    const otherPosts = blogPosts.filter((p) => p.slug !== activePost.slug).slice(0, 3);

    return (
      <article className="bg-white min-h-screen py-8 sm:py-12">
        <Helmet>
          <title>{activePost.seoTitle}</title>
          <meta name="description" content={activePost.metaDescription} />
          <link rel="canonical" href={canonicalUrl} />
          <meta property="og:title" content={activePost.seoTitle} />
          <meta property="og:description" content={activePost.metaDescription} />
          <meta property="og:url" content={canonicalUrl} />
          <meta property="og:type" content="article" />
          <meta property="og:image" content={`${BASE_URL}${activePost.coverImage}`} />
          <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
          <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        </Helmet>

        <div className="container mx-auto px-4 max-w-4xl">
          <nav aria-label="Fil d'Ariane" className="text-xs text-gray-500 mb-6 flex flex-wrap items-center gap-2">
            <Link to="/" className="hover:text-red-600 transition">Accueil</Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-red-600 transition">Blog &amp; Guides</Link>
            <span>/</span>
            <span className="text-gray-900 font-semibold truncate">{activePost.title}</span>
          </nav>

          <div className="mb-6">
            <span className="inline-block bg-red-50 text-red-700 text-xs font-bold px-3 py-1 rounded-full mb-3">
              {activePost.category}
            </span>
            <h1 className="text-2xl sm:text-4xl font-black text-gray-900 leading-tight mb-4">
              {activePost.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
              <span>{activePost.author}</span>
              <span>•</span>
              <time dateTime={activePost.updatedAt}>Mis à jour le {activePost.updatedAt}</time>
              <span>•</span>
              <span>{activePost.readTime} de lecture</span>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden bg-gray-950 mb-8 border border-gray-200 aspect-[16/9] flex items-center justify-center">
            <img
              src={activePost.coverImage}
              alt={activePost.title}
              width={960}
              height={540}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </div>

          <p className="text-base sm:text-lg text-gray-700 font-medium leading-relaxed mb-8 bg-gray-50 border-l-4 border-red-600 p-4 rounded-r-xl">
            {activePost.excerpt}
          </p>

          <div className="space-y-8">
            {activePost.sections.map((section, idx) => (
              <section key={idx} className="space-y-3">
                <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-gray-700 leading-relaxed text-sm sm:text-base">
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* Related Catalog Links */}
          <div className="mt-10 p-6 bg-gray-50 rounded-2xl border border-gray-200">
            <h2 className="text-base font-black text-gray-900 mb-3">
              Équipements &amp; Rayons Associés sur GearShop.ma
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {activePost.relatedLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="px-4 py-2 rounded-lg bg-white border border-gray-200 hover:border-red-600 hover:text-red-600 text-xs font-bold text-gray-800 transition shadow-2xs"
                >
                  {link.label} →
                </Link>
              ))}
            </div>
          </div>

          {/* Studio Advice / Devis CTA */}
          <div className="mt-8 p-6 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black mb-1">Besoin d&apos;un devis ou d&apos;un conseil technique au Maroc ?</h2>
              <p className="text-xs text-gray-300">
                Boutique en ligne basée à Casablanca · Facture ICE B2B · Livraison 24h-48h partout au Maroc.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {onOpenQuote && (
                <button
                  type="button"
                  onClick={onOpenQuote}
                  className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  Demander un Devis
                </button>
              )}
              <a
                href="https://wa.me/212724664656"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                WhatsApp Expert
              </a>
            </div>
          </div>

          {/* More Articles */}
          <div className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="text-lg font-black text-gray-900 mb-4">Autres guides GearShop Maroc</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {otherPosts.map((post) => (
                <Link
                  key={post.slug}
                  to={`/blog/${post.slug}`}
                  className="p-4 rounded-xl border border-gray-200 hover:border-red-500 transition flex flex-col justify-between bg-white"
                >
                  <div>
                    <span className="text-[10px] font-bold text-red-600 uppercase">{post.category}</span>
                    <h3 className="text-sm font-bold text-gray-900 mt-1 line-clamp-2">{post.title}</h3>
                  </div>
                  <span className="text-xs font-semibold text-gray-500 mt-3">{post.readTime} →</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </article>
    );
  }

  // Blog Index View (/blog)
  const indexCanonical = `${BASE_URL}/blog`;

  return (
    <section className="bg-gray-50 min-h-screen py-10 sm:py-14">
      <Helmet>
        <title>Blog Photo, Vidéo &amp; Cinéma au Maroc | Guides GearShop</title>
        <meta
          name="description"
          content="Guides d'achat, comparatifs caméras, objectifs 7Artisans, filtres K&F Concept et éclairage studio Godox pour créateurs et pros au Maroc."
        />
        <link rel="canonical" href={indexCanonical} />
      </Helmet>

      <div className="container mx-auto px-4 max-w-6xl">
        <nav aria-label="Fil d'Ariane" className="text-xs text-gray-500 mb-5 flex items-center gap-2">
          <Link to="/" className="hover:text-red-600 transition">Accueil</Link>
          <span>/</span>
          <span className="text-gray-900 font-semibold">Blog &amp; Guides</span>
        </nav>

        <div className="mb-8">
          <span className="inline-block bg-red-600 text-white text-[11px] font-black px-3 py-1 rounded uppercase tracking-wider mb-3">
            Ressources &amp; Comparatifs Maroc
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3">
            Blog Photo, Vidéo &amp; Cinéma — GearShop Maroc
          </h1>
          <p className="text-sm sm:text-base text-gray-600 max-w-2xl">
            Comparatifs caméras, guides d&apos;optiques, éclairage studio et conseils terrain rédigés par notre équipe à Casablanca.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-gray-900 text-white'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-gray-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-200 hover:border-red-500 hover:shadow-lg transition flex flex-col"
            >
              <div className="aspect-[16/9] bg-gray-950 overflow-hidden">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  width={640}
                  height={360}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold text-red-600 mb-2">
                    <span>{post.category}</span>
                    <span className="text-gray-400 font-medium">{post.readTime}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-gray-900 group-hover:text-red-600 transition mb-2 leading-snug">
                    {post.title}
                  </h2>
                  <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-gray-900">
                  <span>Lire le guide</span>
                  <span className="text-red-600 group-hover:translate-x-1 transition-transform">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogPage;
