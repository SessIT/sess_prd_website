// /blog/<slug> — article template (T12). Data: src/data/blogIndex.js + blogPosts.js.
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, Phone } from 'lucide-react';
import { BLOG_INDEX, getBlogEntry } from '../data/blogIndex';
import { BLOG_POSTS } from '../data/blogPosts';
import { formatBlogDate, readMinutes } from '../framework/blogUtils';
import { openEnquiry } from '../framework/openEnquiry';
import NotFound from './NotFound';
import './blog.css';

const Block = ({ block }) => {
  if (block.h2) return <h2>{block.h2}</h2>;
  if (block.list) {
    const List = block.ordered ? 'ol' : 'ul';
    return (
      <List>
        {block.list.map((item) => (
          <li key={item.label || item.text}>
            {item.label && <strong>{item.label}: </strong>}
            {item.text}
          </li>
        ))}
      </List>
    );
  }
  return <p>{block.p}</p>;
};

const BlogPost = ({ slug }) => {
  const post = getBlogEntry(slug);
  const content = BLOG_POSTS[slug];
  if (!post || !content) return <NotFound />;

  const index = BLOG_INDEX.findIndex((p) => p.slug === slug);
  const newer = BLOG_INDEX[index - 1];
  const older = BLOG_INDEX[index + 1];
  const more = BLOG_INDEX.filter((p) => p.slug !== slug).slice(0, 3);

  return (
    <div style={{ background: 'var(--bg-base)' }}>
      <section className="blog-hero">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link to="/">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/blog">Blog</Link></li>
            </ol>
          </nav>
          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-white/85">
            <span className="blog-chip">{post.category}</span>
            <time dateTime={post.datePublished}>{formatBlogDate(post.datePublished)}</time>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} aria-hidden="true" /> {readMinutes(content.body)} min read
            </span>
          </div>
          <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">{post.title}</h1>
          <p className="mt-4 text-base sm:text-lg text-white/85 leading-relaxed max-w-3xl">{post.description}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="blog-prose max-w-3xl">
          {content.body.map((block, i) => (
            <Block key={i} block={block} />
          ))}

          {content.related?.length > 0 && (
            <p>
              <strong style={{ color: 'var(--text-heading)' }}>Related: </strong>
              {content.related.map((r, i) => (
                <span key={r.path}>
                  {i > 0 && ' · '}
                  <Link to={r.path} className="blog-link">{r.label}</Link>
                </span>
              ))}
            </p>
          )}
        </article>

        <aside className="space-y-6 lg:sticky lg:top-28 self-start">
          <img
            src={content.image}
            alt={content.imageAlt}
            width="1080"
            height="1080"
            decoding="async"
            className="w-full aspect-square object-cover rounded-[20px] border"
            style={{ borderColor: 'var(--border-default)' }}
          />
          <div className="blog-aside p-6">
            <h2 className="text-lg font-bold">Need help with your test chamber?</h2>
            <p className="mt-2 text-sm leading-relaxed">
              Talk to the SESS team about a new chamber, service visit or AMC.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <button type="button" className="blog-btn" onClick={() => openEnquiry('')}>
                Request a Quote <ArrowRight size={16} aria-hidden="true" />
              </button>
              <a href="tel:+917548873688" className="blog-btn blog-btn-ghost">
                <Phone size={16} aria-hidden="true" /> +91 75488 73688
              </a>
            </div>
          </div>
        </aside>
      </div>

      {(newer || older) && (
        <nav aria-label="More articles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-4 sm:grid-cols-2">
          {older ? (
            <Link to={older.path} className="blog-card p-5 group">
              <span className="blog-meta inline-flex items-center gap-1.5"><ArrowLeft size={14} aria-hidden="true" /> Older article</span>
              <h3 className="mt-2 font-semibold leading-snug">{older.title}</h3>
            </Link>
          ) : <span />}
          {newer && (
            <Link to={newer.path} className="blog-card p-5 group sm:text-right">
              <span className="blog-meta inline-flex items-center gap-1.5 sm:justify-end">Newer article <ArrowRight size={14} aria-hidden="true" /></span>
              <h3 className="mt-2 font-semibold leading-snug">{newer.title}</h3>
            </Link>
          )}
        </nav>
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>More from the blog</h2>
          <Link to="/blog" className="blog-link inline-flex items-center gap-1.5 text-sm">
            All articles <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {more.map((p) => (
            <Link key={p.slug} to={p.path} className="blog-card group">
              <div className="overflow-hidden">
                <img src={BLOG_POSTS[p.slug].image} alt="" loading="lazy" decoding="async" width="1080" height="1080" className="w-full aspect-[4/3] object-cover" />
              </div>
              <div className="p-5 flex flex-col gap-2 flex-1">
                <span className="blog-meta"><time dateTime={p.datePublished}>{formatBlogDate(p.datePublished)}</time></span>
                <h3 className="font-semibold leading-snug">{p.title}</h3>
                <span className="blog-readmore mt-auto pt-1 inline-flex items-center gap-1.5">
                  Read article <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default BlogPost;
