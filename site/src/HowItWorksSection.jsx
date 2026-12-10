import { useEffect, useRef, useState } from 'react';
import { Maximize, Pause, Play, Volume2, VolumeX } from 'lucide-react';

export default function HowItWorksSection() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(true);
  const [srcLoaded, setSrcLoaded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);

  useEffect(() => {
    const video = videoRef.current;
    const section = sectionRef.current;
    if (!video || !section) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSrcLoaded(true);
          video.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          video.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.2 }
    );
    io.observe(section);

    return () => io.disconnect();
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    const next = !muted;
    video.muted = next;
    setMuted(next);
  };

  const handleVolume = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    const video = videoRef.current;
    if (!video) return;
    video.volume = val;
    if (val === 0) {
      video.muted = true;
      setMuted(true);
    } else if (muted) {
      video.muted = false;
      setMuted(false);
    }
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      video.requestFullscreen?.();
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative z-10 flex flex-col justify-center bg-[#060608] py-16 md:min-h-screen md:py-24"
    >
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          {/* Bright at top-left & bottom-right, vague across top-right & bottom-left */}
          <linearGradient id="how-ray-all" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef3c7" stopOpacity="1" />
            <stop offset="22%" stopColor="#fbbf24" stopOpacity="0.65" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.14" />
            <stop offset="78%" stopColor="#fbbf24" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="1" />
          </linearGradient>
        </defs>
      </svg>

      <div className="mx-auto w-[92vw] sm:w-[80vw] max-w-5xl">
        <h2 className="text-center text-[32px] font-bold tracking-tight text-(--ink-strong) sm:text-[44px] sm:leading-[1.12]">
          How it works
        </h2>

        <div className="relative mx-auto mt-10 w-full max-w-4xl sm:mt-12">
          {/* Grained ray radiating outside all 4 borders */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
          >
            <rect
              x="0.5"
              y="0.5"
              width="calc(100% - 1px)"
              height="calc(100% - 1px)"
              rx="16"
              fill="none"
              stroke="url(#how-ray-all)"
              strokeWidth="16"
              filter="url(#ray-glow)"
            />
          </svg>

          <div
            className="relative z-10 aspect-video w-full overflow-hidden rounded-2xl border bg-[#0c0c10]"
            style={{ borderColor: 'rgba(255, 255, 255, 0.1)' }}
          >
            <video
              ref={videoRef}
              src={srcLoaded ? './easterite-promo.mp4' : undefined}
              preload="metadata"
              autoPlay
              muted
              loop
              playsInline
              onClick={togglePlay}
              className="block h-full w-full cursor-pointer object-cover"
            />
          </div>

          {/* Crisp amber border stroke */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          >
            <rect
              x="0.5"
              y="0.5"
              width="calc(100% - 1px)"
              height="calc(100% - 1px)"
              rx="16"
              fill="none"
              stroke="url(#how-ray-all)"
              strokeWidth="1.4"
            />
          </svg>
        </div>

        {/* Centered controls outside the video container */}
        <div className="mx-auto mt-5 flex w-fit items-center justify-center gap-3 rounded-full border border-white/[0.08] bg-[#0c0c10] px-4 py-2 text-zinc-300">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/[0.05] text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-amber-300"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/[0.05] text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-amber-300"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={muted ? 0 : volume}
            onChange={handleVolume}
            aria-label="Volume"
            className="h-1 w-20 cursor-pointer accent-amber-400"
          />

          <button
            type="button"
            onClick={handleFullscreen}
            aria-label="Fullscreen"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/[0.05] text-zinc-200 transition-colors hover:bg-white/[0.1] hover:text-amber-300"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
