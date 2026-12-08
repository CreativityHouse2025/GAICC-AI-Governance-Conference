import { VIDEO_POSTER, VIDEO_URL } from "@/content/event";
import { AutoVideo } from "./AutoVideo";
import { PlayIcon } from "./Icons";
import { SectionHead } from "./SectionHead";

/** Turns a YouTube or Vimeo page link into its privacy-friendly embed URL. */
function embedUrl(src: string): string | null {
  const yt = src.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`;
  const vm = src.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

function Player({ src }: { src: string }) {
  const embed = embedUrl(src);
  if (embed) {
    return (
      <iframe
        src={embed}
        title="Creativity House video"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        loading="lazy"
      />
    );
  }
  return <AutoVideo src={src} poster={VIDEO_POSTER || undefined} title="Conference video" />;
}

export function VideoSection() {
  const src = VIDEO_URL.trim();
  return (
    <section id="video" aria-labelledby="video-title">
      <div className="wrap">
        <SectionHead id="video-title" label="Watch" title="The conference in one minute">
          One day in Kuala Lumpur bringing together policymakers, lawmakers and practitioners shaping AI governance.
        </SectionHead>
        <div className="video">
          {src ? (
            <Player src={src} />
          ) : (
            <div className="video-placeholder">
              <div className="play">
                <PlayIcon />
              </div>
              <strong>Video coming soon</strong>
              <span>Placeholder: add your YouTube, Vimeo or MP4 link</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
