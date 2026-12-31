import { Link, useParams } from 'react-router';
import { ArrowUpRight } from 'lucide-react';
import Seo from '@/components/Seo';
import Band from '@/components/Band';
import Button from '@/components/shared/Button';
import Unbroken from '@/components/shared/Unbroken';
import NotFound from '@/pages/NotFound';
import { formatDate, news } from '@/lib/news';

/** Text from a post, where [words](https://address) is a link and Z-Polymers stays on one line. */
const withLinks = (text: string) =>
  text.split(/(\[[^\]]+\]\(https:\/\/[^\s)]+\))/).map((part, i) => {
    if (i % 2 === 0) return <Unbroken key={i}>{part}</Unbroken>;
    const [words, address] = part.slice(1, -1).split('](');
    return (
      <a key={i} href={address} className="underline underline-offset-2">
        <Unbroken>{words}</Unbroken>
      </a>
    );
  });

export default function NewsPost() {
  const { slug } = useParams();
  const post = news.find((p) => p.slug === slug);
  if (post === undefined) return <NotFound />;

  return (
    <>
      <Seo title={post.title} description={post.summary} path={`/news/f/${encodeURIComponent(post.slug)}`} />
      <Band>
        <article className="card-light mx-auto max-w-3xl rounded-card p-6 md:p-12">
          <Link to="/resources" className="tap-target font-display font-semibold">
            All posts
          </Link>
          <h1 className="mt-6 [overflow-wrap:anywhere] text-3xl leading-tight font-semibold md:text-4xl">
            <Unbroken>{post.title}</Unbroken>
          </h1>
          <p className="type-caption mt-3">
            <time dateTime={post.date.toISOString().slice(0, 10)}>{formatDate(post.date)}</time>
          </p>
          <div className="mt-8 flex flex-col gap-5">
            {post.body.split(/(?:\r?\n){2,}/).map((block, i) =>
              block.startsWith('## ') ? (
                <h2 key={i} className="type-card mt-4">
                  <Unbroken>{block.slice(3)}</Unbroken>
                </h2>
              ) : (
                <p key={i} className="type-body">
                  {withLinks(block)}
                </p>
              ),
            )}
            {post.link && (
              <Button href={post.link.href} className="self-start">
                {post.link.label} <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
              </Button>
            )}
          </div>
        </article>
      </Band>
    </>
  );
}
