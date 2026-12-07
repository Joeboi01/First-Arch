export const articleDate = new Intl.DateTimeFormat('en-GM', { dateStyle: 'long', timeZone: 'UTC' });

export function postHref(slug) {
  return `/blog/${slug}`;
}

export function assignPostSlugs(posts) {
  const reserved = new Set();
  const retained = posts.map(({ slug }) => {
    if (typeof slug !== 'string' || slug.length > 120 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
        || reserved.has(slug)) return null;
    reserved.add(slug);
    return slug;
  });

  return posts.map((post, index) => {
    if (retained[index]) return { ...post, slug: retained[index] };
    const base = post.title.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100).replace(/-$/, '') || 'article';
    let slug = base;
    for (let suffix = 2; reserved.has(slug); suffix++) slug = `${base}-${suffix}`;
    reserved.add(slug);
    return { ...post, slug };
  });
}
