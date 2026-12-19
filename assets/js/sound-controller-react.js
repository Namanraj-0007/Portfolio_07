import React from 'react';
import { createRoot } from 'react-dom/client';
import { motion } from 'framer-motion';

(() => {
  'use strict';
  const h = React.createElement;
  const storageKey = 'namandip-portfolio-sound-v1';
  // Mixkit “Vastness” by Andrew Ev, used under the Mixkit Stock Music Free License.
  const trackUrl = 'https://assets.mixkit.co/music/184/184.mp3';
  function readPreferences() {
    try { return { enabled: false, position: 0, volume: .32, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; }
    catch { return { enabled: false, position: 0, volume: .32 }; }
  }
  const saved = readPreferences();

  function SoundController() {
    const audioRef = React.useRef(null);
    const controllerRef = React.useRef(null);
    const wantedRef = React.useRef(false);
    const volumeRef = React.useRef(Number(saved.volume) || 0);
    const positionRef = React.useRef(Number(saved.position) || 0);
    const actionRef = React.useRef(0);
    const fadeRef = React.useRef({ frame: 0, token: 0 });
    const savedBucketRef = React.useRef(-1);
    const positionRestoredRef = React.useRef(false);
    const [volume, setVolume] = React.useState(volumeRef.current);
    const [volumeOpen, setVolumeOpen] = React.useState(false);
    const [playing, setPlaying] = React.useState(false);
    const [failed, setFailed] = React.useState(false);
    const [status, setStatus] = React.useState(saved.enabled ? 'Soundtrack paused. Activate the gramophone to resume.' : 'Soundtrack off');
    const [resumeAvailable, setResumeAvailable] = React.useState(Boolean(saved.enabled));

    React.useEffect(() => {
      function closeVolume(event) {
        if (!controllerRef.current?.contains(event.target)) setVolumeOpen(false);
      }
      document.addEventListener('pointerdown', closeVolume);
      return () => document.removeEventListener('pointerdown', closeVolume);
    }, []);

    function persist(enabled = wantedRef.current) {
      const audio = audioRef.current;
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          enabled,
          position: audio && Number.isFinite(audio.currentTime) ? audio.currentTime : positionRef.current,
          volume: volumeRef.current
        }));
      } catch { /* Playback remains available when browser storage is disabled. */ }
    }

    function fadeTo(target, duration, done) {
      const audio = audioRef.current;
      const fade = fadeRef.current;
      cancelAnimationFrame(fade.frame);
      const token = ++fade.token;
      const startVolume = audio.volume;
      const startTime = performance.now();
      const ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration;
      function step(now) {
        if (token !== fade.token) return;
        const progress = ms ? Math.min(1, (now - startTime) / ms) : 1;
        const eased = 1 - (1 - progress) ** 3;
        audio.volume = startVolume + (target - startVolume) * eased;
        if (progress < 1) fade.frame = requestAnimationFrame(step);
        else { fade.frame = 0; done?.(); }
      }
      fade.frame = requestAnimationFrame(step);
    }

    async function togglePlayback() {
      const audio = audioRef.current;
      if (wantedRef.current) {
        wantedRef.current = false;
        ++actionRef.current;
        persist(false);
        fadeTo(0, 360, () => {
          audio.pause();
          audio.volume = volumeRef.current;
          setPlaying(false);
          setStatus('Soundtrack paused');
          persist(false);
        });
        return;
      }

      const action = ++actionRef.current;
      wantedRef.current = true;
      persist(true);
      audio.volume = 0;
      try {
        await audio.play();
        if (action !== actionRef.current || !wantedRef.current) { audio.pause(); return; }
        setPlaying(true);
        setResumeAvailable(false);
        setStatus('Soundtrack playing');
        fadeTo(volumeRef.current, 420);
        persist(true);
      } catch {
        if (action !== actionRef.current) return;
        wantedRef.current = false;
        audio.volume = volumeRef.current;
        setPlaying(false);
        setFailed(true);
        setStatus('Soundtrack could not be loaded');
        setResumeAvailable(false);
        persist(false);
      }
    }

    function changeVolume(event) {
      const next = Number(event.currentTarget.value) / 100;
      volumeRef.current = next;
      setVolume(next);
      if (wantedRef.current) fadeTo(next, 120);
      else audioRef.current.volume = next;
      persist();
    }

    React.useEffect(() => {
      const audio = audioRef.current;
      audio.volume = volumeRef.current;
      function restorePosition() {
        if (positionRestoredRef.current) return;
        positionRestoredRef.current = true;
        const position = positionRef.current;
        if (Number.isFinite(position) && position > 0 && position < audio.duration) audio.currentTime = position;
      }
      function savePosition() {
        positionRef.current = audio.currentTime;
        persist();
      }
      function onTimeUpdate() {
        const bucket = Math.floor(audio.currentTime / 5);
        if (bucket === savedBucketRef.current) return;
        savedBucketRef.current = bucket;
        savePosition();
      }
      function onError() {
        if (!wantedRef.current) return;
        wantedRef.current = false;
        setPlaying(false);
        setFailed(true);
        setStatus('Soundtrack could not be loaded');
        setResumeAvailable(false);
        persist(false);
      }
      audio.addEventListener('loadedmetadata', restorePosition, { once: true });
      audio.addEventListener('timeupdate', onTimeUpdate);
      audio.addEventListener('error', onError);
      addEventListener('pagehide', savePosition);
      return () => {
        audio.removeEventListener('loadedmetadata', restorePosition);
        audio.removeEventListener('timeupdate', onTimeUpdate);
        audio.removeEventListener('error', onError);
        removeEventListener('pagehide', savePosition);
        cancelAnimationFrame(fadeRef.current.frame);
      };
    }, []);

    const controllerClass = `sound-controller${playing ? ' is-playing' : ''}${volumeOpen ? ' is-volume-open' : ''}`;
    return h('div', { className: controllerClass, ref: controllerRef },
      h(motion.button, {
        className: 'gramophone-trigger', type: 'button', onClick: () => { setVolumeOpen((open) => !open); togglePlayback(); },
        'aria-label': playing ? 'Pause background soundtrack' : (resumeAvailable ? 'Resume background soundtrack' : 'Play background soundtrack'),
        'aria-pressed': playing, 'aria-expanded': volumeOpen, 'aria-controls': 'music-volume', title: playing ? 'Pause soundtrack and adjust volume' : 'Play soundtrack and adjust volume',
        whileHover: { y: -2, rotateX: 5, rotateY: -6 },
        whileTap: { scale: .97 },
        transition: { type: 'spring', stiffness: 260, damping: 22 }
      },
        h('svg', { className: 'music-model', viewBox: '0 0 100 100', focusable: 'false', 'aria-hidden': 'true' },
            h('defs', null,
              h('linearGradient', { id: 'headphone-shell', x1: '0', y1: '0', x2: '1', y2: '1' }, h('stop', { offset: '0', stopColor: '#eaffff' }), h('stop', { offset: '.38', stopColor: '#78dced' }), h('stop', { offset: '.72', stopColor: '#347fa7' }), h('stop', { offset: '1', stopColor: '#15294b' })),
              h('linearGradient', { id: 'headphone-pad', x1: '0', y1: '0', x2: '1', y2: '1' }, h('stop', { offset: '0', stopColor: '#b5f4ff' }), h('stop', { offset: '.45', stopColor: '#418daf' }), h('stop', { offset: '1', stopColor: '#132542' }))
            ),
            h('path', { className: 'headphone-band-shadow', d: 'M25 54V45a25 25 0 0 1 50 0v9' }),
            h('path', { className: 'headphone-band', d: 'M25 53V44a25 25 0 0 1 50 0v9' }),
            h('path', { className: 'headphone-cup-side', d: 'M20 49h10v31H20q-5-2-5-7V56q0-6 5-7Zm50 0h10q5 1 5 7v17q0 6-5 8H70Z' }),
            h('path', { className: 'headphone-cup', d: 'M20 47h10q4 1 4 6v23q0 6-5 7H20q-5-1-5-7V54q0-6 5-7Zm50 0h10q5 1 5 7v22q0 6-5 7H70q-5-1-5-7V53q0-5 5-6Z' }),
            h('path', { className: 'headphone-detail', d: 'M21 54v21m58-21v21' })
        )
      ),
      h('label', { className: 'volume-dial', title: `Volume ${Math.round(volume * 100)}%` },
        h('span', { className: 'volume-dial-face', style: { '--volume-angle': `${volume * 270 - 135}deg`, '--volume-level': `${volume * 100}%` }, 'aria-hidden': 'true' },
          h('i', { className: 'volume-dial-indicator' }),
          h('i', { className: 'volume-dial-center' })
        ),
        h('input', { id: 'music-volume', type: 'range', min: 0, max: 100, value: Math.round(volume * 100), onChange: changeVolume, 'aria-label': `Music volume, ${Math.round(volume * 100)} percent`, tabIndex: volumeOpen ? 0 : -1 })
      ),
      h('audio', { ref: audioRef, src: trackUrl, preload: 'none', loop: true }),
      h('span', { className: 'sr-only', role: 'status', 'aria-live': 'polite' }, status)
    );
  }

  const mount = document.getElementById('sound-controller-root');
  if (mount) createRoot(mount).render(h(SoundController));
})();
