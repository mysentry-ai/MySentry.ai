import { AnnualPrice, MonthlyPrice, OfferLabel } from "@/components/MonthlyPrice";
import { withCurrentMonthlyArticlePrices } from "@shared/monthly-pricing-html";
import { optimizePublicImageHtml } from "@shared/performance-image-html";
import { blogDisplayWordCount, removeBlogDisplayDisclaimers } from "@shared/blog-display-disclaimers";
import PerformanceImage from "@/components/PerformanceImage";
import { useEffect, useMemo } from 'react';
import { useRoute, useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { ArrowLeft, Clock, Calendar, Share2, Facebook, Twitter, Linkedin, Loader2 } from 'lucide-react';
import BlogCTA from '../components/BlogCTA';
import { Link } from 'wouter';
import { fallbackBlogCategories, getFallbackBlogPostBySlug, getFallbackRelatedPosts } from '@/lib/blogFallback';
import { getHeldBlogTitle, isHeldBlogSlug } from '@shared/seo/content-governance';
import { canonicalizeBlogContentLinks, normalizeBlogImagePath } from '@shared/seo/blog-assets';

const BlogPost = () => {
  const [match, params] = useRoute('/blog/:slug');
  const [, navigate] = useLocation();
  const slug = params?.slug || '';
  const isExactRingPressRelease = slug === 'mysentry-now-available-ring-appstore';
  const isEditorialHold = isHeldBlogSlug(slug);

  // Fetch from database
  const postQuery = trpc.blog.public.getBySlug.useQuery(
    { slug },
    { enabled: !!slug && !isEditorialHold, retry: false, staleTime: 30_000 }
  );

  const isRedirect = postQuery.data?.redirect;
  const newSlug = postQuery.data?.newSlug;
  const apiPost = isRedirect ? null : postQuery.data?.post;
  const availabilityError = postQuery.isError && /network|fetch|timeout|timed out|deadline|aborted|connection|database not available/i.test(postQuery.error.message);
  const fallbackPost = !isEditorialHold && !isRedirect && !postQuery.isLoading && !apiPost &&
    (!postQuery.isError || availabilityError) ? getFallbackBlogPostBySlug(slug) : null;
  const post = apiPost || fallbackPost;
  const useFallbackPost = (!apiPost && !!fallbackPost) ||
    (!!apiPost && apiPost.id === getFallbackBlogPostBySlug(slug)?.id);

  // Handle redirect
  useEffect(() => {
    if (isRedirect && newSlug) {
      navigate(`/blog/${newSlug}`, { replace: true });
    }
  }, [isRedirect, newSlug, navigate]);

  // Fetch related posts
  const relatedQuery = trpc.blog.public.related.useQuery(
    {
      categoryId: post?.categoryId ?? 0,
      excludeId: post?.id ?? 0,
      tags: Array.isArray(post?.tags) ? (post.tags as string[]) : null,
      limit: 4,
    },
    { enabled: !!post?.categoryId && !!post?.id && !isEditorialHold && !isRedirect && !isExactRingPressRelease && !useFallbackPost, retry: false, staleTime: 30_000 }
  );
  const relatedPosts = useFallbackPost
    ? getFallbackRelatedPosts(post?.categoryId ?? 0, post?.id ?? 0)
    : relatedQuery.data || [];

  // Fetch categories for name lookup
  const categoriesQuery = trpc.blog.public.categories.useQuery(undefined, {
    enabled: !!post && !isEditorialHold && !isRedirect && !isExactRingPressRelease && !useFallbackPost,
    retry: false,
    staleTime: 60_000,
  });
  const categoryMap = useMemo(() => {
    const map: Record<number, string> = {};
    (categoriesQuery.data?.length ? categoriesQuery.data : fallbackBlogCategories).forEach(c => { map[c.id] = c.name; });
    return map;
  }, [categoriesQuery.data, useFallbackPost]);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const formatDate = (date: string | Date | null) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Loading state
  if (!isEditorialHold && (postQuery.isLoading || isRedirect)) {
    return (
      <div className="min-h-screen bg-[#fcfbf9]">
        <Navbar />
        <div className="flex items-center justify-center pt-40 pb-20">
          <Loader2 className="w-8 h-8 animate-spin text-[#386758]" />
        </div>
        <Footer />
      </div>
    );
  }

  if (isEditorialHold) {
    const editorialTitle = post?.title || getHeldBlogTitle(slug);
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-[#f3faf6] to-[#e8f3fb] font-sans text-gray-900">
        <SEO
          title={`${editorialTitle} | Editorial Review`}
          description="This MySentry article is temporarily unavailable while product, safety, medical, legal, or comparison claims are reviewed."
          canonical={`https://mysentry.ai/blog/${slug}`}
          noindex
        />
        <Navbar />
        <main className="mx-auto max-w-4xl px-4 pb-24 pt-36 sm:px-6 lg:px-8">
          <Link href="/blogs" className="inline-flex items-center text-sm font-bold uppercase tracking-widest text-[#0b6848] hover:underline">
            <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />
            Safety &amp; Health Hub
          </Link>
          <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#007bc2]">Editorial review in progress</p>
            <h1 className="mt-4 text-4xl font-bold leading-tight text-[#0b2f4f] sm:text-5xl">{editorialTitle}</h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-700">
              This article is temporarily unavailable while the MySentry team reviews product, safety, medical, legal, response, or comparison statements against current evidence and approved product status.
            </p>
            <p className="mt-4 leading-relaxed text-slate-600">
              The original article has been withheld rather than showing claims that are not ready for publication. This page is marked noindex until the review is complete.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/blogs" className="inline-flex items-center justify-center rounded-xl bg-[#0b6848] px-6 py-3 font-bold text-white hover:bg-[#084f38] focus:outline-none focus:ring-2 focus:ring-[#007bc2]">
                Browse Reviewed Articles
              </Link>
              <Link href="/how-it-works" className="inline-flex items-center justify-center rounded-xl border border-[#0b6848] px-6 py-3 font-bold text-[#0b6848] hover:bg-[#edf8f1] focus:outline-none focus:ring-2 focus:ring-[#007bc2]">
                Review How MySentry Works
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (postQuery.isError && !post) {
    return (
      <div className="min-h-screen bg-[#fcfbf9]">
        <Navbar />
        <main role="alert" className="text-center pt-40 pb-20">
          <h1 className="text-4xl font-medium text-gray-900 mb-4">Article could not be loaded</h1>
          <button onClick={() => postQuery.refetch()} className="text-[#386758] hover:underline">Try again</button>
          <div className="mt-4"><Link href="/blogs" className="text-[#386758] hover:underline">Return to Safety &amp; Health Hub</Link></div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#fcfbf9]">
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-medium text-gray-900 mb-4">Article Not Found</h1>
          <Link href="/blogs" className="text-[#386758] hover:underline">
            Return to Safety &amp; Health Hub
          </Link>
        </div>
        </div>
        <Footer />
      </div>
    );
  }

  const categoryName = post.categoryId ? categoryMap[post.categoryId] : null;
  const postUpdatedAt = post.updatedAt;
  const postHeroImageCaption = post.heroImageCaption;
  const displayContentHtml = isExactRingPressRelease
    ? post.contentHtml || ''
    : removeBlogDisplayDisclaimers(post.contentHtml || '', slug);

  return (
    <div className="min-h-screen bg-[#fcfbf9] font-sans text-gray-900">
      <SEO 
        title={post.metaTitle || post.title}
        description={post.metaDescription || post.excerpt || ''}
        image={normalizeBlogImagePath(post.ogImageUrl || post.heroImageUrl)}
        canonical={`https://mysentry.ai/blog/${slug}`}
        type="article"
        noindex={post.isIndexed === false}
        nofollow={post.isFollowed === false}
      />

      {/* Article Schema (JSON-LD) for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            description: post.metaDescription || post.excerpt || '',
            image: normalizeBlogImagePath(post.heroImageUrl),
            datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
            dateModified: postUpdatedAt ? new Date(postUpdatedAt).toISOString() : undefined,
            author: {
              "@type": "Organization",
              name: post.authorName || "MySentry Editorial Team",
              url: "https://mysentry.ai"
            },
            publisher: {
              "@type": "Organization",
              name: "MySentry",
              url: "https://mysentry.ai",
              logo: {
                "@type": "ImageObject",
                url: "https://mysentry.ai/brand/mysentry-logo-tagline.326aee005a17.png"
              }
            },
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": `https://mysentry.ai/blog/${slug}`
            },
            wordCount: isExactRingPressRelease
              ? post.contentHtml ? post.contentHtml.replace(/<[^>]*>/g, '').split(/\s+/).length : undefined
              : displayContentHtml ? blogDisplayWordCount(displayContentHtml) : undefined,
            articleSection: categoryName || undefined,
            keywords: Array.isArray(post.tags) ? (post.tags as string[]).join(', ') : undefined
          })
        }}
      />
      <Navbar />

      {/* Article Header - Centered & Editorial */}
      <header className="pt-32 pb-12 px-4 md:px-8 max-w-4xl mx-auto text-center">
        <Link href="/blogs" className="inline-flex items-center text-gray-900 hover:text-[#386758] mb-8 transition-colors text-sm font-bold uppercase tracking-widest">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Safety & Health Hub
        </Link>
        
        {categoryName && (
          <div className="mb-6">
            <span className="bg-[#e8f5e9] text-[#386758] px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
              {categoryName}
            </span>
          </div>
        )}

        {isExactRingPressRelease && (
          <div className="mb-6 flex items-center justify-center gap-6 text-gray-900 text-sm font-medium uppercase tracking-wider border-t border-b border-gray-200 py-6">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {formatDate(post.publishedAt)}
            </span>
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> {post.readTimeMinutes || 5} min read
            </span>
          </div>
        )}

        {isExactRingPressRelease && (
          <p
            data-exact-pr-part="release-label"
            className="mb-5 text-sm font-bold uppercase tracking-[0.18em] text-[#0b6848]"
          >
            FOR IMMEDIATE RELEASE
          </p>
        )}

        <h1 className="text-4xl md:text-5xl lg:text-[55px] font-medium text-gray-900 mb-8 leading-tight font-barlow">
          {post.title}
        </h1>

        {isExactRingPressRelease && post.excerpt && (
          <p
            data-exact-pr-part="subtitle"
            className="mx-auto mb-8 max-w-3xl text-xl italic leading-relaxed text-gray-800 md:text-2xl"
          >
            {post.excerpt}
          </p>
        )}

        {!isExactRingPressRelease && (
          <div className="flex items-center justify-center gap-6 text-gray-900 text-sm font-medium uppercase tracking-wider border-t border-b border-gray-200 py-6">
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> {formatDate(post.publishedAt)}
            </span>
            <span className="w-1 h-1 bg-gray-300 rounded-full" />
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> {post.readTimeMinutes || 5} min read
            </span>
          </div>
        )}
      </header>

      {/* Hero Image - Wide & Cinematic */}
      {post.heroImageUrl && (
        <div className="w-full max-w-[1400px] mx-auto px-0 md:px-8 mb-16">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] md:aspect-[2/1] overflow-hidden rounded-none sm:rounded-2xl">
            <PerformanceImage
              src={normalizeBlogImagePath(post.heroImageUrl)}
              alt={post.heroImageAlt || post.title} 
              className="absolute inset-0 w-full h-full object-cover"
              loading="lazy"
              width="1200" height="600"
            />
            {categoryName && (
              <div className="absolute top-4 left-4 sm:top-6 sm:left-6 bg-white/90 backdrop-blur-sm px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">
                {categoryName}
              </div>
            )}
            {postHeroImageCaption && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                <p className="text-white text-sm text-center">{postHeroImageCaption}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Layout */}
      <div className="container mx-auto px-4 max-w-[1200px] flex flex-col lg:flex-row gap-16 relative">
        
        {/* Sidebar - Share & Progress (Sticky) */}
        <aside className="hidden lg:block w-48 relative">
          <div className="sticky top-32 flex flex-col gap-8">
            <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Share</div>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-[#386758] hover:text-white hover:border-[#386758] transition-all"
              >
                <Facebook className="w-4 h-4" />
              </button>
              <button 
                onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(post.title)}`, '_blank')}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-[#386758] hover:text-white hover:border-[#386758] transition-all"
              >
                <Twitter className="w-4 h-4" />
              </button>
              <button 
                onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-[#386758] hover:text-white hover:border-[#386758] transition-all"
              >
                <Linkedin className="w-4 h-4" />
              </button>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                }}
                className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-900 hover:bg-[#386758] hover:text-white hover:border-[#386758] transition-all"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Article Content */}
        <article className="flex-1 max-w-3xl mx-auto lg:mx-0">
          {!isExactRingPressRelease && post.excerpt && (
            <p className="text-xl md:text-2xl text-gray-900 leading-relaxed mb-12 font-light border-l-4 border-[#386758] pl-6 italic">
              {post.excerpt}
            </p>
          )}

          <div 
            id="blog-content"
            className="prose prose-lg max-w-none blog-content"
            dangerouslySetInnerHTML={{
              __html: isExactRingPressRelease
                ? optimizePublicImageHtml(post.contentHtml || '')
                : optimizePublicImageHtml(canonicalizeBlogContentLinks(withCurrentMonthlyArticlePrices(displayContentHtml))),
            }}
          />

          {isExactRingPressRelease && (
            <aside aria-label="Current service terms" className="mt-8 rounded-2xl border border-[#004F7B] bg-[#F3F8FA] p-6 text-[#004F7B]">
              <h2 className="text-xl font-bold mb-2">Current service terms</h2>
              <p>The announcement above is preserved as originally published. 24/7 professional monitoring is included in all paid MySentry plans. Individual: <MonthlyPrice plan="individual" />/month or <AnnualPrice plan="individual" />/year. Family: <MonthlyPrice plan="family" />/month or <AnnualPrice plan="family" />/year for you plus up to 5 loved ones, 6 people total. <OfferLabel />. 7-day free trial, cancel anytime.</p>
              <p className="mt-2">The Ring offer is separate: $4.99/month per device.</p>
              <a href="/pricing" className="inline-block mt-3 underline font-bold">Review current pricing</a>
            </aside>
          )}

          {/* Tags */}
          {!isExactRingPressRelease && Array.isArray(post.tags) && post.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex flex-wrap gap-2">
                {(post.tags as string[]).map((tag: string, i: number) => (
                  <span key={i} className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Author Bio Box */}
          {!isExactRingPressRelease && (
            <div className="mt-16 p-8 bg-white rounded-2xl border border-gray-100 flex items-center gap-6 shadow-sm">
              <div className="w-16 h-16 bg-[#e8f5e9] rounded-full flex items-center justify-center text-[#386758] font-bold text-xl">
                {(post.authorName || 'MS').split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Written By</div>
                <div className="text-lg font-bold text-gray-900">{post.authorName || 'MySentry Editorial Team'}</div>
                <p className="text-gray-900 text-sm mt-1">Articles are reviewed for practical information about safety planning, wellness signals, and independence.</p>
              </div>
            </div>
          )}

          {/* CTA Section - Integrated */}
          {!isExactRingPressRelease && <BlogCTA />}
        </article>
      </div>

      {/* Related Articles Section */}
      {!isExactRingPressRelease && relatedPosts.length > 0 && (
        <section className="bg-white py-24 mt-24 border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-[1400px]">
            <h3 className="text-3xl font-medium text-gray-900 mb-12 text-center font-barlow">
              More from {categoryName || 'this category'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedPosts.map((rp) => (
                <Link key={rp.id} href={`/blog/${rp.slug}`}>
                  <div className="group cursor-pointer">
                    <div className="relative overflow-hidden rounded-xl aspect-[3/2] mb-6 bg-gray-100">
                      <PerformanceImage
                        src={normalizeBlogImagePath(rp.heroImageUrl) || '/images/cdn/GqszcNTBcTbleCyx.jpg'}
                        alt={rp.heroImageAlt || rp.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                        width="600" height="400"
                      />
                      {rp.categoryId && categoryMap[rp.categoryId] && (
                        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-[#1a1a1a]">
                          {categoryMap[rp.categoryId]}
                        </div>
                      )}
                    </div>
                    <h4 className="text-xl font-medium text-gray-900 mb-2 leading-tight group-hover:underline decoration-1 underline-offset-4">
                      {rp.title}
                    </h4>
                    <div className="text-xs font-bold uppercase tracking-wider text-gray-400 mt-3">
                      {rp.readTimeMinutes || 5} min read
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default BlogPost;
