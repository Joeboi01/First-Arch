import { ArrowUpRight } from 'lucide-react';
import { cmsConfigured, hasSession } from '../../lib/auth';
import { getContent } from '../../lib/storage';
import { AdminBrand } from './dashboard';
import { Editor, LoginForm } from './editor';
import './admin.css';

export const metadata = { title: 'First Arch Site Admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Admin() {
  if (await hasSession()) return <Editor initial={await getContent()} />;
  return <main className="admin admin-login">
    <header className="admin-login-header">
      <AdminBrand />
      <a href="/" className="admin-text-button">View website <ArrowUpRight size={16} aria-hidden="true" /></a>
    </header>
    <section className="login-panel">
      <h1>Admin sign-in</h1>
      {cmsConfigured() ? <><p>Sign in to edit the First Arch website.</p><LoginForm /></> :
        <p>Set up the CMS password and session secret in the server environment to sign in.</p>}
    </section>
  </main>;
}
