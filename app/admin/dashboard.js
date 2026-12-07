'use client';

import Image from 'next/image';
import { useState } from 'react';
import {
  ArrowRight, ArrowUpRight, Building2, CircleHelp, ClipboardList, Globe2, Images,
  LayoutDashboard, LogOut, MessageSquareQuote, MoreHorizontal, Newspaper, Settings, Upload,
} from 'lucide-react';
import { logout } from './actions';

export const adminViews = {
  dashboard: { label: 'Overview', title: 'Dashboard', Icon: LayoutDashboard, groups: [] },
  website: { label: 'Website', title: 'Website settings', Icon: Globe2, groups: ['business', 'hero', 'about', 'contact'], description: 'Edit business details and the main sections of the homepage.' },
  services: { label: 'Services', title: 'Cleaning services', Icon: ClipboardList, groups: ['services'], description: 'Manage the services and photos shown on the homepage.' },
  gallery: { label: 'Projects', title: 'Project gallery', Icon: Images, groups: ['gallery'], description: 'Add project photos, locations and before-and-after comparisons.' },
  testimonials: { label: 'Testimonials', title: 'Testimonials', Icon: MessageSquareQuote, groups: ['testimonials'], description: 'Manage customer quotes, ratings and photos.' },
  clients: { label: 'Past clients', title: 'Past clients & logos', Icon: Building2, groups: ['clients'], description: 'Add client names, logos and website links.' },
  posts: { label: 'Blog posts', title: 'Blog posts', Icon: Newspaper, groups: ['posts'], description: 'Edit cleaning articles, summaries and cover images.' },
  faq: { label: 'FAQs', title: 'Frequently asked questions', Icon: CircleHelp, groups: ['faq'], description: 'Update the answers customers see on the homepage.' },
  settings: { label: 'Settings', title: 'Settings', Icon: Settings, groups: [], description: 'Manage your admin sign-in.' },
};

const mobileViews = ['dashboard', 'website', 'services', 'gallery'];
const additionalViews = ['testimonials', 'clients', 'posts', 'faq', 'settings'];
const dashboardCounts = ['services', 'gallery', 'testimonials', 'posts'];

export function AdminBrand({ onSelect }) {
  const mark = <>
    <Image src="/favicon.svg" alt="" width={36} height={36} />
    <span>First Arch<small>Site admin</small></span>
  </>;
  return onSelect
    ? <button type="button" className="admin-brand" onClick={() => onSelect('dashboard')}>{mark}</button>
    : <a href="/admin" className="admin-brand">{mark}</a>;
}

function ViewButton({ id, current, onSelect }) {
  const { Icon, label } = adminViews[id];
  return <button type="button" className="admin-nav-button" data-view={id}
    aria-current={id === current ? 'page' : undefined} onClick={() => onSelect(id)}>
    <Icon size={20} aria-hidden="true" /><span>{label}</span>
  </button>;
}

export function AdminSidebar({ current, onSelect }) {
  return <aside className="admin-sidebar">
    <AdminBrand onSelect={onSelect} />
    <nav aria-label="Admin navigation">
      <div className="admin-nav-group">
        {mobileViews.map(id => <ViewButton key={id} id={id} current={current} onSelect={onSelect} />)}
      </div>
      <div className="admin-nav-group">
        {additionalViews.map(id => <ViewButton key={id} id={id} current={current} onSelect={onSelect} />)}
      </div>
    </nav>
    <a href="/" target="_blank" rel="noopener" className="admin-view-site">View website <ArrowUpRight size={17} aria-hidden="true" /></a>
  </aside>;
}

export function AdminMobileNav({ current, onSelect }) {
  const [moreOpen, setMoreOpen] = useState(false);
  function select(id) {
    setMoreOpen(false);
    onSelect(id);
  }

  return <nav className="admin-bottom-nav" aria-label="Mobile admin navigation" onKeyDown={event => {
    if (event.key === 'Escape') setMoreOpen(false);
  }}>
    {mobileViews.map(id => <ViewButton key={id} id={id} current={current} onSelect={select} />)}
    <button type="button" className="admin-nav-button" aria-expanded={moreOpen} aria-controls="admin-more-menu"
      aria-current={additionalViews.includes(current) ? 'true' : undefined} onClick={() => setMoreOpen(open => !open)}>
      <MoreHorizontal size={20} aria-hidden="true" /><span>More</span>
    </button>
    <div className="admin-more-menu" id="admin-more-menu" hidden={!moreOpen}>
      {additionalViews.map(id => <ViewButton key={id} id={id} current={current} onSelect={select} />)}
      <a href="/" target="_blank" rel="noopener" className="admin-view-site">View website <ArrowUpRight size={17} aria-hidden="true" /></a>
    </div>
  </nav>;
}

export function AdminTopbar({ dirty, busy, publishing, onSelect }) {
  return <header className="admin-topbar">
    <div className="admin-mobile-brand"><AdminBrand onSelect={onSelect} /></div>
    <div className="admin-topbar-actions">
      <span className={dirty ? 'admin-status admin-status-dirty' : 'admin-status'}>{dirty ? 'Unpublished changes' : 'Up to date'}</span>
      <button type="submit" form="cms-editor" className="admin-button admin-button-primary" disabled={busy || !dirty} aria-label="Publish changes">
        <Upload size={17} aria-hidden="true" />{publishing ? 'Publishing…' : 'Publish'}
      </button>
      <form action={logout}>
        <button className="admin-sign-out" type="submit" aria-label="Sign out" title="Sign out"><LogOut size={19} aria-hidden="true" /></button>
      </form>
    </div>
  </header>;
}

export function Dashboard({ content, revision, dirty, onSelect }) {
  const { business } = content;
  return <>
    <div className="admin-page-heading"><h1>Dashboard</h1><p>Manage the First Arch Cleaning Services website.</p></div>
    <div className="admin-stat-grid">
      {dashboardCounts.map(id => {
        const { label, Icon, groups } = adminViews[id];
        return <button type="button" className="admin-stat" key={id} onClick={() => onSelect(id)}>
          <span className={`admin-stat-icon admin-stat-icon-${id}`}><Icon size={22} aria-hidden="true" /></span>
          <ArrowRight className="admin-stat-arrow" size={17} aria-hidden="true" />
          <span className="admin-stat-value">{content[groups[0]].length}</span>
          <span className="admin-stat-label">{label}</span>
        </button>;
      })}
    </div>
    <div className="admin-overview-grid">
      <section className="admin-panel admin-details">
        <div className="admin-panel-heading"><h2>Business details</h2><button type="button" className="admin-text-button" onClick={() => onSelect('website')}>Edit details <ArrowRight size={16} aria-hidden="true" /></button></div>
        <dl>
          <div><dt>Phone & WhatsApp</dt><dd>{business.phone}</dd></div>
          <div><dt>Email</dt><dd>{business.email}</dd></div>
          <div><dt>Opening hours</dt><dd>{business.hours}</dd></div>
        </dl>
      </section>
      <section className="admin-panel admin-publication">
        <div className="admin-panel-heading"><h2>Publishing</h2></div>
        <p className={dirty ? 'admin-status admin-status-dirty' : 'admin-status'}>{dirty ? 'Unpublished changes' : 'Website content is up to date'}</p>
        <p>{revision ? `Published revision ${revision}` : 'The site is showing its initial content.'}</p>
        <a className="admin-text-button" href="/" target="_blank" rel="noopener">View live website <ArrowUpRight size={16} aria-hidden="true" /></a>
      </section>
    </div>
  </>;
}
