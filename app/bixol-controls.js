'use client';

import Image from 'next/image';
import { Fragment, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Menu, Pause, Play, Search, Settings } from 'lucide-react';
import { imageSource, uploadedImagePattern } from '../lib/content';

export function MobileNavigation({ links }) {
  return <details className="bx-mobile-menu" onKeyDown={event => {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary')?.focus();
    }
  }}>
    <summary aria-label="Navigation menu"><Menu size={27} aria-hidden="true" /></summary>
    <nav aria-label="Mobile navigation">{links.map(({ label, href }) => <a key={label} href={href}
      onClick={event => { event.currentTarget.closest('details').open = false; }}>{label}</a>)}</nav>
  </details>;
}

export function SiteSearch({ entries }) {
  const [query, setQuery] = useState('');
  const [isOpen, setOpen] = useState(false);
  const results = query.trim() ? entries.filter(entry => entry.label.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 7) : [];
  return <div className="bx-search" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={event => {
    if (event.key === 'Escape') setOpen(false);
  }}>
    <form role="search" onSubmit={event => { event.preventDefault(); setOpen(true); }}>
      <input aria-label="Search the site" type="search" placeholder="Search" value={query}
        onChange={event => { setQuery(event.target.value); setOpen(true); }} onFocus={() => setOpen(true)} />
      <button type="submit" aria-label="Show search results"><Search size={17} strokeWidth={3} /></button>
    </form>
    {isOpen && query.trim() && <ul className="bx-search-results">
      {results.map(result => <li key={result.href}><a href={result.href} onClick={() => setOpen(false)}>{result.label}</a></li>)}
      {!results.length && <li className="bx-no-results">No matches. <a href="#services" onClick={() => setOpen(false)}>Browse services</a></li>}
    </ul>}
  </div>;
}

export function HeroSlider({ slides, hours, showGallery, children }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const slide = slides[current];

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (paused || interacting || reducedMotion.matches || slides.length < 2) return;
    const timer = window.setInterval(() => setCurrent(index => (index + 1) % slides.length), 9000);
    return () => window.clearInterval(timer);
  }, [interacting, paused, slides.length]);

  function move(offset) {
    setCurrent(index => (index + offset + slides.length) % slides.length);
    setPaused(true);
  }

  return <section className="bx-hero" aria-label={slides[0].label}
    onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}>
    <div className="bx-hero-background" key={slide.image}>
      <Image src={imageSource(slide.image)} alt="" fill sizes="100vw" preload={current === 0} unoptimized={uploadedImagePattern.test(slide.image)} />
    </div>
    <div className="bx-hero-stars bx-scroll-motion" aria-hidden="true"><i /><i /></div>
    <div className="bx-wave" aria-hidden="true" />
    <div className="bx-container bx-hero-inner">
      <h1 className="bx-visually-hidden">{slides[0].title} {slides[0].accent}</h1>
      <div className="bx-slide-copy">
        <Fragment key={current}>
          <a href={showGallery ? '#gallery' : '#about'} className="bx-video-button"
            aria-label={showGallery ? 'Explore First Arch’s work' : 'About First Arch'}><Play size={17} fill="currentColor" aria-hidden="true" /></a>
          <div className="bx-slide-title">{slide.title}<br />{slide.accent}</div>
          <p>{slide.description}</p>
          <a className="bx-button" href={current === 0 ? '#services' : '#contact'}>{current === 0 ? 'Our Services' : 'Get a Quote'} <span><Settings size={22} aria-hidden="true" /></span></a>
        </Fragment>
      </div>
      <div className="bx-appointment bx-appointment-desktop" id="appointment">
        <p>{hours}</p><h2>Online Appointment</h2>
        {children}
      </div>
    </div>
    {slides.length > 1 && <div className="bx-slider-controls" aria-label="Slideshow controls">
      <button className="bx-previous" type="button" onClick={() => move(-1)} aria-label="Previous slide"><ArrowLeft size={23} /></button>
      <button className="bx-next" type="button" onClick={() => move(1)} aria-label="Next slide"><ArrowRight size={23} /></button>
      <button className="bx-pause" type="button" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}>
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </div>}
  </section>;
}

