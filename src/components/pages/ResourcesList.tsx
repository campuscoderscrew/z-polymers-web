import { Link } from 'react-router';
import DownloadsList from '@/components/material/DownloadsList';
import SectionHeading from '@/components/shared/SectionHeading';
import Unbroken from '@/components/shared/Unbroken';
import { formatDate, news } from '@/lib/news';

export default function ResourcesList() {
  return (
    <div className="flex flex-col gap-16">
      <div>
        <SectionHeading label="Downloads" title="Data sheets and guides" />
        <DownloadsList />
      </div>

      <div>
        <SectionHeading
          label="News"
          title="Latest from Z-Polymers"
          intro="Product updates, test results and Tullomer in the wild."
        />
        {news.length ? (
          <div className="grid gap-6 md:grid-cols-3">
            {news.map((post) => (
              <article key={post.slug} className="relative flex flex-col gap-2 rounded-card border border-border bg-surface p-6 transition-colors hover:border-accent">
                <p className="type-caption">
                  <time dateTime={post.date.toISOString().slice(0, 10)}>{formatDate(post.date)}</time>
                </p>
                <h3 className="type-card">
                  <Link
                    to={`/news/f/${encodeURIComponent(post.slug)}`}
                    className="text-fg-strong no-underline after:absolute after:inset-0 after:rounded-card hover:text-accent"
                  >
                    <Unbroken>{post.title}</Unbroken>
                  </Link>
                </h3>
                <p className="type-body">
                  <Unbroken>{post.summary}</Unbroken>
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="type-body">News is on the way.</p>
        )}
      </div>
    </div>
  );
}
