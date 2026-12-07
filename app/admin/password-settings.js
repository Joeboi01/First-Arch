'use client';

import { useActionState } from 'react';
import { changePassword } from './actions';

export function PasswordSettings({ disabled }) {
  const [state, action, pending] = useActionState(changePassword, {});
  return <section className="admin-panel admin-password-panel" aria-labelledby="admin-password-title">
    <div className="admin-panel-heading"><h2 id="admin-password-title">Change password</h2></div>
    <form action={action} className="admin-form">
      <fieldset disabled={disabled || pending}>
        <label>Current password
          <input type="password" name="currentPassword" autoComplete="current-password" required maxLength={512} />
        </label>
        <label>New password
          <input type="password" name="newPassword" autoComplete="new-password" required minLength={12} maxLength={512} aria-describedby="admin-password-help" />
        </label>
        <p id="admin-password-help" className="admin-password-help">Use at least 12 characters.</p>
        <label>Confirm new password
          <input type="password" name="confirmation" autoComplete="new-password" required minLength={12} maxLength={512} />
        </label>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        {state.message && <p className="form-success" role="status">{state.message}</p>}
        <button type="submit" className="admin-button admin-button-primary">
          {pending ? 'Changing password…' : 'Change password'}
        </button>
      </fieldset>
    </form>
  </section>;
}
