import { useEffect, useState } from 'react';

// Live-site previews are full websites rendered in a 400%-sized iframe and scaled
// down. On phones (3x pixel density, tight memory) a few of these plus the WebGL
// hero are enough for iOS Safari to kill the tab, which shows as a white screen
// mid-scroll. So live previews are desktop-only; everywhere else the card shows
// the work's image, or just the branded gradient background.
const LIVE_PREVIEW_QUERY = '(min-width: 901px) and (hover: hover) and (pointer: fine)';

function useLivePreviews() {
  const [live, setLive] = useState(() => window.matchMedia(LIVE_PREVIEW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(LIVE_PREVIEW_QUERY);
    const onChange = () => setLive(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return live;
}

export default function WorkThumb({ title, link, img, isSite }) {
  const live = useLivePreviews();

  return (
    <div className="work-thumb" style={{ overflow: 'hidden' }}>
      {live && link && isSite ? (
        <iframe
          src={link}
          title={title}
          loading="lazy"
          tabIndex={-1}
          scrolling="no"
          style={{ position: 'absolute', top: 0, left: 0, width: '400%', height: '400%', transform: 'scale(0.25)', transformOrigin: 'top left', border: 'none', pointerEvents: 'none' }}
        />
      ) : img ? (
        <img
          src={img}
          alt={title}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', inset: 0 }}
        />
      ) : null}
    </div>
  );
}
