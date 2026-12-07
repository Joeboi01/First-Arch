import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { articleDate } from '../../../lib/blog';
import { imageSource, media, uploadedImagePattern } from '../../../lib/content';
import { getContent } from '../../../lib/storage';
import '../../bixol.css';

export const dynamic = 'force-dynamic';

async function readPost(params) {
  const { slug } = await params;
  const { business, posts } = (await getContent()).content;
  const post = posts.find(entry => entry.slug === slug);
  if (!post) notFound();
  return { business, post };
}

export async function generateMetadata({ params }) {
  const { business, post } = await readPost(params);
  return {
    title: `${post.title} | ${business.name}`,
    description: post.description,
    icons: { icon: '/favicon.svg' },
  };
}

export default async function BlogPost({ params }) {
  const { business, post } = await readPost(params);
  return <div className="bixol-site bx-blog-detail">
    <header className="bx-blog-banner">
      <div className="bx-container">
        <Link href="/" className="bx-blog-brand">
          <Image src="/favicon.svg" alt="" width={40} height={36} />
          {business.name}
        </Link>
      </div>
    </header>
    <main>
      <article className="bx-container bx-blog-story">
        <Link href="/#blog" className="bx-blog-back"><ArrowLeft size={18} aria-hidden="true" /> Back to the blog</Link>
        <header>
          {post.date && <time dateTime={post.date}>{articleDate.format(new Date(post.date))}</time>}
          <h1>{post.title}</h1>
          <p>{post.description}</p>
        </header>
        {post.image && <div className="bx-blog-cover bx-photo">
          <Image src={imageSource(post.image)} alt={media[post.image]?.alt ?? ''} fill
            sizes="(max-width: 850px) 100vw, 810px" unoptimized={uploadedImagePattern.test(post.image)} />
        </div>}
        {post.body && <div className="bx-blog-body">
          {post.body.split(/\r?\n(?:[\t ]*\r?\n)+/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>}
      </article>
    </main>
  </div>;
}
