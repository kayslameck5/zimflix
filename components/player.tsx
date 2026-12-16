'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Hls from 'hls.js';
import {
  Captions,
  Gauge,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';

function seconds(value: number) {
  if (!Number.isFinite(value) || value < 0) return '0:00';
  const total = Math.floor(value);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
}

type CaptionTrack = { src: string; srcLang: string; label: string };

export function VideoPlayer({
  src,
  poster,
  title,
  captions = [],
  startAt = 0,
  autoPlay = false,
  onProgress,
  onEnded,
}: {
  src: string;
  poster?: string | null;
  title: string;
  captions?: CaptionTrack[];
  startAt?: number;
  autoPlay?: boolean;
  onProgress?: (seconds: number, duration: number) => void;
  onEnded?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState(1);
  const [captionsOn, setCaptionsOn] = useState(captions.length > 0);
  const [levels, setLevels] = useState<string[]>([]);
  const [level, setLevel] = useState(-1);
  const [fullscreen, setFullscreen] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const hideTimer = useRef<number | null>(null);
  const lastReported = useRef(0);
  const progressHandler = useRef(onProgress);
  const endedHandler = useRef(onEnded);

  useEffect(() => {
    progressHandler.current = onProgress;
    endedHandler.current = onEnded;
  }, [onProgress, onEnded]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let disposed = false;
    setError(null);

    async function attach() {
      if (!video) return;
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
        return;
      }
      if (src.endsWith('.m3u8')) {
        try {
          const { default: HlsPlayer } = await import('hls.js');
          if (disposed || !HlsPlayer.isSupported()) {
            if (!disposed) setError('This browser cannot play the HLS stream.');
            return;
          }
          const hls = new HlsPlayer({ enableWorker: true });
          hlsRef.current = hls;
          hls.loadSource(src);
          hls.attachMedia(video);
          hls.on(HlsPlayer.Events.MANIFEST_PARSED, () => {
            setLevels(hls.levels.map((item) => (item.height ? `${item.height}p` : 'Auto')));
          });
          hls.on(HlsPlayer.Events.ERROR, (_event, data) => {
            if (data.fatal) setError('The video stream could not be loaded or is no longer available.');
          });
          return;
        } catch {
          setError('The video player could not be initialised.');
          return;
        }
      }
      video.src = src;
    }

    attach();

    const onTime = () => {
      setCurrent(video.currentTime);
      if (video.buffered.length) {
        const end = video.buffered.end(video.buffered.length - 1);
        setBuffered(end);
      }
      if (
        progressHandler.current &&
        video.currentTime > 5 &&
        video.currentTime - lastReported.current >= 15
      ) {
        lastReported.current = video.currentTime;
        progressHandler.current(video.currentTime, video.duration || 0);
      }
    };
    const onFinish = () => {
      if (progressHandler.current && video.duration) {
        progressHandler.current(video.duration, video.duration);
      }
      endedHandler.current?.();
    };
    const onDuration = () => setDuration(video.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onWaiting = () => setWaiting(true);
    const onReady = () => {
      setWaiting(false);
      if (startAt > 0 && video.currentTime < 1) video.currentTime = startAt;
      if (autoPlay) void video.play().catch(() => setPlaying(false));
    };
    const onVolume = () => {
      setVolume(video.volume);
      setMuted(video.muted);
    };
    const onRate = () => setRate(video.playbackRate);
    const onError = () => setError('This media file could not be played. It may be unavailable or unlicensed in your region.');

    video.addEventListener('timeupdate', onTime);
    video.addEventListener('progress', onTime);
    video.addEventListener('durationchange', onDuration);
    video.addEventListener('loadedmetadata', onReady);
    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('waiting', onWaiting);
    video.addEventListener('playing', onReady);
    video.addEventListener('volumechange', onVolume);
    video.addEventListener('ratechange', onRate);
    video.addEventListener('ended', onFinish);
    video.addEventListener('error', onError);

    return () => {
      disposed = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.removeEventListener('timeupdate', onTime);
      video.removeEventListener('progress', onTime);
      video.removeEventListener('durationchange', onDuration);
      video.removeEventListener('loadedmetadata', onReady);
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('waiting', onWaiting);
      video.removeEventListener('playing', onReady);
      video.removeEventListener('volumechange', onVolume);
      video.removeEventListener('ratechange', onRate);
      video.removeEventListener('ended', onFinish);
      video.removeEventListener('error', onError);
    };
  }, [src, startAt, autoPlay]);

  useEffect(() => {
    if (videoRef.current?.textTracks) {
      Array.from(videoRef.current.textTracks).forEach((track) => {
        track.mode = captionsOn ? 'showing' : 'hidden';
      });
    }
  }, [captionsOn, captions.length]);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const scheduleHide = useCallback(() => {
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (playing) setControlsVisible(false);
    }, 3200);
  }, [playing]);

  function toggle() {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => undefined);
    else video.pause();
  }

  function seekBy(delta: number) {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.max(0, Math.min(video.duration || 0, video.currentTime + delta));
  }

  async function toggleFullscreen() {
    if (!containerRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await containerRef.current.requestFullscreen();
    } catch {
      setError('Fullscreen mode is not available in this browser.');
    }
  }

  async function togglePip() {
    const video = videoRef.current;
    if (!video) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await video.requestPictureInPicture();
    } catch {
      setError('Picture-in-picture is not available in this browser.');
    }
  }

  const progress = duration ? (current / duration) * 100 : 0;
  const buffer = duration ? (buffered / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className={`video-player ${fullscreen ? 'is-fullscreen' : ''} ${controlsVisible ? 'controls-visible' : ''}`}
      onMouseMove={() => {
        setControlsVisible(true);
        scheduleHide();
      }}
      onMouseLeave={() => playing && setControlsVisible(false)}
    >
      <video
        ref={videoRef}
        className="video-element"
        poster={poster ?? undefined}
        playsInline
        preload="metadata"
        aria-label={title}
        onClick={toggle}
      >
        {captions.map((track) => (
          <track
            key={track.src}
            kind="captions"
            src={track.src}
            srcLang={track.srcLang}
            label={track.label}
          />
        ))}
      </video>

      {waiting && <span className="player-spinner" aria-label="Buffering" />}
      {error && (
        <div className="player-error" role="alert">
          <p>{error}</p>
          <button className="btn btn-secondary btn-sm" type="button" onClick={() => window.location.reload()}>
            Reload player
          </button>
        </div>
      )}

      <div className="player-center">
        <button type="button" className="player-big-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
          {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>
      </div>

      <div className="player-controls">
        <input
          className="player-seek"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          aria-label="Seek video"
          style={{ ['--progress' as string]: `${progress}%`, ['--buffer' as string]: `${buffer}%` }}
          onChange={(event) => {
            const video = videoRef.current;
            if (video) video.currentTime = Number(event.target.value);
          }}
        />
        <div className="player-control-row">
          <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button type="button" onClick={() => seekBy(-10)} aria-label="Rewind 10 seconds">
            <RotateCcw size={16} />
          </button>
          <button type="button" onClick={() => seekBy(10)} aria-label="Forward 10 seconds">
            <RotateCw size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              const video = videoRef.current;
              if (!video) return;
              video.muted = !video.muted;
            }}
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted || volume === 0 ? <VolumeX size={17} /> : volume < 0.5 ? <Volume1 size={17} /> : <Volume2 size={17} />}
          </button>
          <input
            className="player-volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            aria-label="Volume"
            onChange={(event) => {
              const video = videoRef.current;
              if (!video) return;
              video.volume = Number(event.target.value);
              video.muted = Number(event.target.value) === 0;
            }}
          />
          <span className="player-time">
            {seconds(current)} / {seconds(duration)}
          </span>
          <span className="player-spacer" />
          {captions.length > 0 && (
            <button
              type="button"
              className={captionsOn ? 'is-active' : ''}
              aria-pressed={captionsOn}
              aria-label="Toggle captions"
              onClick={() => setCaptionsOn((value) => !value)}
            >
              <Captions size={18} />
            </button>
          )}
          <label className="player-select" aria-label="Playback speed">
            <Gauge size={16} />
            <select
              value={rate}
              onChange={(event) => {
                const video = videoRef.current;
                if (video) video.playbackRate = Number(event.target.value);
              }}
            >
              {[0.75, 1, 1.25, 1.5, 2].map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </label>
          {levels.length > 1 && (
            <label className="player-select" aria-label="Video quality">
              <select
                value={level}
                onChange={(event) => {
                  const next = Number(event.target.value);
                  setLevel(next);
                  if (hlsRef.current) hlsRef.current.currentLevel = next;
                }}
              >
                <option value={-1}>Auto</option>
                {levels.map((label, index) => (
                  <option key={`${label}-${index}`} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button type="button" onClick={togglePip} aria-label="Picture in picture">
            <PictureInPicture2 size={17} />
          </button>
          <button type="button" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            {fullscreen ? <Minimize size={17} /> : <Maximize size={17} />}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AudioPlayer({
  src,
  title,
  subtitle,
  artwork,
  autoPlay = false,
}: {
  src: string;
  title: string;
  subtitle?: string | null;
  artwork?: string | null;
  autoPlay?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrent(audio.currentTime);
    const onDuration = () => setDuration(audio.duration || 0);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onError = () => setError('This audio file could not be played.');
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, [src]);

  return (
    <div className="audio-player">
      <audio ref={audioRef} src={src} preload="metadata" autoPlay={autoPlay} />
      <div className="audio-main">
        {artwork ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="audio-art" src={artwork} alt="" />
        ) : (
          <span className="audio-art audio-art-fallback">
            <Volume2 size={20} />
          </span>
        )}
        <div className="audio-copy">
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
          {error && <span className="form-error">{error}</span>}
        </div>
        <button
          type="button"
          className="audio-play"
          aria-label={playing ? 'Pause audio' : 'Play audio'}
          onClick={() => {
            const audio = audioRef.current;
            if (!audio) return;
            if (audio.paused) void audio.play().catch(() => setError('Playback could not start.'));
            else audio.pause();
          }}
        >
          {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </button>
      </div>
      <div className="audio-controls">
        <span className="player-time">{seconds(current)}</span>
        <input
          className="player-seek"
          type="range"
          min={0}
          max={duration || 0}
          step={0.1}
          value={current}
          aria-label="Seek audio"
          onChange={(event) => {
            const audio = audioRef.current;
            if (audio) audio.currentTime = Number(event.target.value);
          }}
        />
        <span className="player-time">{seconds(duration)}</span>
        <label className="player-select" aria-label="Audio speed">
          <select
            value={rate}
            onChange={(event) => {
              const audio = audioRef.current;
              const value = Number(event.target.value);
              setRate(value);
              if (audio) audio.playbackRate = value;
            }}
          >
            {[0.75, 1, 1.25, 1.5, 2].map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
        <label className="audio-volume" aria-label="Volume">
          {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(event) => {
              const value = Number(event.target.value);
              setVolume(value);
              if (audioRef.current) audioRef.current.volume = value;
            }}
          />
        </label>
      </div>
    </div>
  );
}
