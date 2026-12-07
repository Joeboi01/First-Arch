'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { arrayMove } from '@dnd-kit/sortable';
import { ArrowUpRight, ChevronDown, Plus, Trash2 } from 'lucide-react';
import Image from 'next/image';
import { postHref } from '../../lib/blog';
import { fieldGroups, fieldLimits, imageFieldTypes, imageSource, imageUploadLimit, media, ratings, uploadedImagePattern } from '../../lib/content';
import { login, publish, uploadImage } from './actions';
import { adminViews, AdminMobileNav, AdminSidebar, AdminTopbar, Dashboard } from './dashboard';
import { SortableEntry, SortableList } from './sortable-list';
import { PasswordSettings } from './password-settings';

const entryId = Symbol('editor entry');

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return <form action={action} className="admin-form">
    <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={512} /></label>
    {state.error && <p className="form-error" role="alert">{state.error}</p>}
    <button className="admin-button admin-button-primary" disabled={pending} type="submit">{pending ? 'Signing in…' : 'Sign in'}</button>
  </form>;
}

function Field({ spec, value, change, upload }) {
  const [, label, type] = spec;
  const image = imageSource(value);
  if (imageFieldTypes.includes(type)) {
    return <div className="editor-image-field">
      {type !== 'logo' && <label>{label}<select value={value} onChange={event => change(event.target.value)}>
        <option value="">{type === 'optional-image' ? 'No image' : 'Select an image'}</option>
        {uploadedImagePattern.test(value) && <option value={value}>Uploaded image</option>}
        {Object.entries(media).map(([key, { alt }]) => <option key={key} value={key}>{alt}</option>)}
      </select></label>}
      {image && <Image className="editor-image-preview" src={image} alt="" width={130} height={84} unoptimized />}
      <label>{type === 'logo' ? label : `Upload ${label.replace(' (optional)', '').toLowerCase()}`}
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={event => {
          const file = event.target.files[0];
          event.target.value = '';
          if (file) upload(file);
        }} />
      </label>
      <small>PNG, JPEG or WebP up to 3 MB</small>
    </div>;
  }
  const onChange = event => change(event.target.value);
  if (type === 'rating') {
    return <label>{label}<select value={value} onChange={onChange}>
      <option value="">No rating</option>
      {ratings.map(rating => <option key={rating} value={rating}>{rating} / 5</option>)}
    </select></label>;
  }
  if (type === 'article' || type === 'long') {
    return <label className={type === 'article' ? 'editor-full-width' : undefined}>{label}
      <textarea value={value} onChange={onChange} rows={type === 'article' ? 8 : 3} maxLength={fieldLimits[type]} />
    </label>;
  }
  const inputType = type === 'date' ? 'date' : type === 'optional-url' ? 'url' : 'text';
  return <label>{label}<input type={inputType} value={value} onChange={onChange} maxLength={fieldLimits[type] ?? 160} /></label>;
}

export function Editor({ initial }) {
  const [content, setContent] = useState(() => {
    const draft = { ...initial.content };
    for (const { key, list } of fieldGroups) {
      if (list) draft[key] = draft[key].map((row, index) => ({ ...row, [entryId]: `${key}-${index}` }));
    }
    return draft;
  });
  const addedEntries = useRef(0);
  const [publishedContent, setPublishedContent] = useState(() => JSON.stringify(initial.content));
  const [currentView, setCurrentView] = useState('dashboard');
  const [state, action, pending] = useActionState(async (previous, form) => {
    try {
      const result = await publish(previous, form);
      if (!result.error) {
        const withPublishedSlugs = draft => ({
          ...draft,
          posts: draft.posts.map((post, index) => ({ ...post, slug: result.postSlugs[index] })),
        });
        setPublishedContent(JSON.stringify(withPublishedSlugs(JSON.parse(form.get('content')))));
        setContent(withPublishedSlugs);
      }
      return result;
    } catch {
      return { ...previous, error: 'Publishing did not finish. Try again.' };
    }
  }, { revision: initial.revision });
  const [uploadState, setUploadState] = useState({});
  const serializedContent = JSON.stringify(content);
  const dirty = serializedContent !== publishedContent;
  const busy = pending || uploadState.pending;
  const view = adminViews[currentView];

  useEffect(() => {
    function restoreView() {
      const id = window.location.hash.slice(1);
      setCurrentView(Object.hasOwn(adminViews, id) ? id : 'dashboard');
    }
    restoreView();
    window.addEventListener('hashchange', restoreView);
    window.addEventListener('popstate', restoreView);
    return () => {
      window.removeEventListener('hashchange', restoreView);
      window.removeEventListener('popstate', restoreView);
    };
  }, []);

  function selectView(id) {
    if (id !== currentView) {
      setCurrentView(id);
      const { pathname, search } = window.location;
      window.history.pushState(null, '', pathname + search + (id === 'dashboard' ? '' : `#${id}`));
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function update(group, index, field, value) {
    setContent(current => ({
      ...current,
      [group.key]: group.list
        ? current[group.key].map((row, position) => position === index ? { ...row, [field]: value } : row)
        : { ...current[group.key], [field]: value },
    }));
  }

  function remove(key, index) {
    setContent(current => ({ ...current, [key]: current[key].filter((_, position) => position !== index) }));
  }

  function add(group) {
    const row = { ...Object.fromEntries(group.fields.map(([key]) => [key, ''])), [entryId]: `added-${++addedEntries.current}` };
    const nextIndex = content[group.key].length;
    setContent(current => ({ ...current, [group.key]: [...current[group.key], row] }));
    window.requestAnimationFrame(() => {
      const entry = document.getElementById(`editor-${group.key}-${nextIndex}`);
      if (entry) {
        entry.open = true;
        entry.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    });
  }

  function move(key, activeId, targetId) {
    setContent(current => {
      const rows = current[key];
      const from = rows.findIndex(row => row[entryId] === activeId);
      const to = rows.findIndex(row => row[entryId] === targetId);
      return from < 0 || to < 0 ? current : { ...current, [key]: arrayMove(rows, from, to) };
    });
  }

  async function upload(group, index, field, file) {
    if (busy) return;
    if (file.size > imageUploadLimit) {
      setUploadState({ error: 'Choose an image up to 3 MB.' });
      return;
    }
    setUploadState({ pending: true });
    try {
      const form = new FormData();
      form.set('photo', file);
      const result = await uploadImage(form);
      if (result.error) {
        setUploadState({ error: result.error });
        return;
      }
      update(group, index, field, result.key);
      setUploadState({ message: 'Image uploaded. Publish changes to update the site.' });
    } catch {
      setUploadState({ error: 'The upload did not finish. Try again.' });
    }
  }

  function renderFields(group, row, index) {
    return <div className="editor-fields">{group.fields.map(spec => <Field key={spec[0]} spec={spec} value={row[spec[0]]}
      change={value => update(group, index, spec[0], value)} upload={file => upload(group, index, spec[0], file)} />)}</div>;
  }

  function renderGroup(group) {
    if (!group.list) {
      return <section className="admin-panel admin-field-group" key={group.key} data-group={group.key}>
        <div className="admin-panel-heading"><h2>{group.label}</h2></div>
        {renderFields(group, content[group.key], 0)}
      </section>;
    }
    const rows = content[group.key];
    const items = rows.map(row => ({
      id: row[entryId], label: row.title || row.question || row.name || `New ${group.item}`,
    }));
    const publishedPosts = group.key === 'posts' ? new Set(JSON.parse(publishedContent).posts.map(post => post.slug)) : null;
    return <section className="admin-entry-list" key={group.key} data-group={group.key} aria-label={group.label}>
      <div className="admin-entry-toolbar">
        <p>{rows.length} {rows.length === 1 ? 'entry' : 'entries'}{rows.length > 1 && <small>Hold the handle and drag to reorder.</small>}</p>
        <button className="admin-button admin-button-primary" type="button" disabled={rows.length >= 30} onClick={() => add(group)}>
          <Plus size={17} aria-hidden="true" /> Add {group.item}
        </button>
      </div>
      {rows.length === 0 && <p className="admin-panel admin-entry-empty">No entries yet.</p>}
      <SortableList id={`reorder-${group.key}`} items={items} move={(from, to) => move(group.key, from, to)}>
        {items.map(({ id, label }, index) => <SortableEntry key={id} id={id} label={label} disabled={busy || rows.length < 2}>
          <details className="admin-entry" id={`editor-${group.key}-${index}`}>
            <summary><span>{label}</span><ChevronDown size={19} aria-hidden="true" /></summary>
            <div className="admin-entry-body">
              {renderFields(group, rows[index], index)}
              <div className="admin-entry-actions">
                <button className="admin-text-button admin-remove" type="button" disabled={rows.length <= (group.minimum ?? 1)} onClick={() => remove(group.key, index)}>
                  <Trash2 size={16} aria-hidden="true" /> Remove {group.item}
                </button>
                {publishedPosts?.has(rows[index].slug) && <a className="admin-text-button" href={postHref(rows[index].slug)} target="_blank" rel="noopener">
                  View published post <ArrowUpRight size={16} aria-hidden="true" />
                </a>}
              </div>
            </div>
          </details>
        </SortableEntry>)}
      </SortableList>
    </section>;
  }

  return <div className="admin admin-workspace">
    <AdminSidebar current={currentView} onSelect={selectView} />
    <div className="admin-workspace-body">
      <AdminTopbar dirty={dirty} busy={busy} publishing={pending} onSelect={selectView} />
      <main className="admin-main">
        <div className="admin-notices">
          {dirty && <p className="admin-status admin-status-dirty admin-mobile-draft">Unpublished changes</p>}
          {state.error && <p className="form-error" role="alert">{state.error}</p>}
          {!state.error && state.message && !dirty && <p className="form-success" role="status">{state.message}</p>}
          {uploadState.error && <p className="form-error" role="alert">{uploadState.error}</p>}
          {uploadState.pending && <p className="admin-uploading" role="status">Uploading image…</p>}
          {uploadState.message && <p className="form-success" role="status">{uploadState.message}</p>}
        </div>
        <form action={action} id="cms-editor" className="admin-editor" hidden={currentView === 'settings'} noValidate onSubmit={event => {
          if (busy || !dirty) event.preventDefault();
          else setUploadState({});
        }}>
          <input type="hidden" name="revision" value={state.revision} />
          <input type="hidden" name="content" value={serializedContent} />
          {currentView === 'dashboard' ? <Dashboard content={content} revision={state.revision} dirty={dirty} onSelect={selectView} /> : <>
            <div className="admin-page-heading"><h1>{view.title}</h1><p>{view.description}</p></div>
            <fieldset disabled={busy}>
              {fieldGroups.filter(group => view.groups.includes(group.key)).map(renderGroup)}
            </fieldset>
          </>}
        </form>
        {currentView === 'settings' && <>
          <div className="admin-page-heading"><h1>{view.title}</h1><p>{view.description}</p></div>
          <PasswordSettings disabled={busy} />
        </>}
      </main>
    </div>
    <AdminMobileNav current={currentView} onSelect={selectView} />
  </div>;
}
