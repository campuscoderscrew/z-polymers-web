/**
 * #20 Video section · Sprint 49, task 4
 * Used on: Material, Resources
 * 3 cards: thumbnail, title, source. Nothing loads from YouTube until a click (privacy + speed),
 * then a youtube-nocookie iframe replaces the thumbnail and starts playing.
 * A card without youtubeId shows "Coming soon".
 */
import { useState } from 'react';
import { Play } from 'lucide-react';

// TODO: real YouTube IDs from Mike (concept v2 only has a search link for the 3D Printing Nerd video).
const videos: { title: string; source: string; youtubeId?: string }[] = [
  { title: 'Unicorn filament? Tullomer from Z-Polymers', source: '3D Printing Nerd' },
  { title: 'Tullomer pull test', source: 'Z-Polymers' },
  { title: 'Bed adhesion demo', source: 'Z-Polymers' },
];

function VideoCard({ title, source, youtubeId }: (typeof videos)[number]) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-border bg-surface">
      <div className="relative aspect-video bg-bg-alt">
        {playing && youtubeId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        ) : (
          <button
            type="button"
            disabled={!youtubeId}
            onClick={() => setPlaying(true)}
            aria-label={youtubeId ? `Play video: ${title}` : `${title}, coming soon`}
            className="group absolute inset-0 grid place-items-center disabled:cursor-not-allowed"
          >
            {youtubeId && (
              <img
                src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
                alt=""
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover"
              />
            )}
            <span className="relative grid size-14 place-items-center rounded-full bg-steel text-white motion-safe:transition-transform group-enabled:group-hover:scale-110 group-disabled:opacity-50">
              <Play className="size-6 translate-x-0.5" fill="currentColor" aria-hidden="true" />
            </span>
            {!youtubeId && <span className="type-caption absolute bottom-3">Coming soon</span>}
          </button>
        )}
      </div>
      <div className="flex flex-col gap-1 p-6">
        <h3 className="type-card">{title}</h3>
        <p className="type-caption">{source}</p>
      </div>
    </article>
  );
}

export default function VideoSection() {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {videos.map((v) => (
        <VideoCard key={v.title} {...v} />
      ))}
    </div>
  );
}
