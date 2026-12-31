import { useState } from 'react';
import { Play } from 'lucide-react';
import Band from '@/components/Band';

type Video = { title: string; source: string; youtubeId?: string };

const videos: Video[] = [
  { title: 'Unicorn filament? Tullomer from Z-Polymers', source: '3D Printing Nerd', youtubeId: 'ngPksruJKr4' },
  { title: '3D printed tow hook pulls a 3,000-pound car', source: 'Z-Polymers', youtubeId: '0WJ8tSQWYe4' },
  { title: 'Interlayer adhesion, old and new', source: 'Z-Polymers', youtubeId: '9NI4SUo3gNc' },
  { title: 'This new filament is ridiculously strong', source: '3D Printing Canada', youtubeId: '8T_hWH_OKig' },
];

/** The play button goes away when the video starts, so the video takes over the keyboard. */
const takeFocus = (frame: HTMLIFrameElement | null) => frame?.focus();

export function VideoCard({ title, source, youtubeId }: Video) {
  const [playing, setPlaying] = useState(false);
  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-border bg-surface">
      <div className="relative aspect-video bg-bg-alt">
        {playing && youtubeId ? (
          <iframe
            ref={takeFocus}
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

export default function VideoSection({ tone }: { tone?: 'alt' }) {
  return (
    <Band
      tone={tone}
      heading={{
        label: 'See it tested',
        title: "Don't take our word for it",
        intro: 'Pull tests, adhesion demos and independent reviews.',
      }}
    >
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {videos.map((v) => (
          <VideoCard key={v.title} {...v} />
        ))}
      </div>
    </Band>
  );
}
