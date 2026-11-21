// Small helpers shared by the blog list and article pages.

export const formatBlogDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Plain text of an article body (for read time and the list excerpt).
export const bodyText = (body = []) =>
  body
    .map((b) => b.p || b.h2 || (b.list || []).map((i) => `${i.label || ''} ${i.text}`).join(' '))
    .join(' ');

export const readMinutes = (body) => Math.max(1, Math.round(bodyText(body).split(/\s+/).length / 200));
