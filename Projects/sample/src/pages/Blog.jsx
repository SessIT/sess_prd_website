// /blog — list of articles (T12). Data: src/data/blogIndex.js + blogPosts.js.
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { BLOG_INDEX } from '../data/blogIndex';
import { BLOG_POSTS } from '../data/blogPosts';
import { formatBlogDate, readMinutes } from '../framework/blogUtils';
import './blog.css';

const BlogCard = ({ post, featured = false }) => {
  const content = BLOG_POSTS[post.slug];
  return (
    <Link
      to={post.path}
      className={`blog-card group ${featured ? 'blog-card--featured' : ''}`}
    >
      <div className={`overflow-hidden bg-slate-100 ${featured ? 'lg:w-1/2 shrink-0' : ''}`}>
        <img
          src={content.image}
          alt=""
          loading={featured ? 'eager' : 'lazy'}
          decoding="async"
          width="1080"
          height="1080"
          className={`w-full object-cover ${featured ? 'aspect-[4/3] lg:aspect-square' : 'aspect-[4/3]'}`}
        />
      </div>
      <div className={`flex flex-col flex-1 gap-3 ${featured ? 'p-6 sm:p-8 lg:p-10 justify-center' : 'p-5 sm:p-6'}`}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="blog-chip">{post.category}</span>
          <span className="blog-meta">
            <time dateTime={post.datePublished}>{formatBlogDate(post.datePublished)}</time>
          </span>
        </div>
        <h2 className={`font-bold leading-snug ${featured ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'}`}>
          {post.title}
        </h2>
        <p className={`leading-relaxed ${featured ? 'text-base' : 'text-sm'}`}>{post.description}</p>
        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="blog-meta inline-flex items-center gap-1.5">
            <Clock size={14} aria-hidden="true" /> {readMinutes(content.body)} min read
          </span>
          <span className="blog-readmore inline-flex items-center gap-1.5">
            Read article <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
};

const Blog = () => {
  const [latest, ...rest] = BLOG_INDEX;
  return (
    <div style={{ background: 'var(--bg-base)' }}>
      <section className="blog-hero relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05] pointer-events-none"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 text-center">
          <span className="blog-chip">SESS Blog</span>
          <h1 className="mt-5 text-4xl sm:text-5xl font-bold tracking-tight">Test Chamber Insights</h1>
          <p className="mt-4 max-w-2xl mx-auto text-base sm:text-lg text-white/85 leading-relaxed">
            Practical guides on operating, maintaining and servicing environmental test chambers, plus news on
            chambers we have built — from the SESS engineering and service team in Chennai.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <h2 className="sr-only">All articles</h2>
        <div className="grid gap-6 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <BlogCard post={latest} featured />
          {rest.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default Blog;
