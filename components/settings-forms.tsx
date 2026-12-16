'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  RotateCcw,
  Save,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from 'lucide-react';
import { usePreferences, useToast, type ThemeMode } from '@/components/providers';
import {
  changePasswordAction,
  saveAccountPreferencesAction,
  updateProfileAction,
  type SettingsState,
} from '@/lib/actions/settings';
import type { AccountPreferences } from '@/lib/data/preferences';
import type { Profile } from '@/lib/types/database';
import type { LanguageId } from '@/lib/site';

const initialSettingsState: SettingsState = { status: 'idle' };

function SettingsStatus({ state }: { state: SettingsState }) {
  if (state.status === 'idle' || !state.message) return null;
  return (
    <p
      role="status"
      className={`form-status ${state.status === 'success' ? 'form-status-success' : 'form-status-error'}`}
    >
      {state.status === 'success' ? <CheckCircle2 size={16} /> : <TriangleAlert size={16} />}
      {state.message}
    </p>
  );
}

const themeOptions: Array<{ value: ThemeMode; label: string; note: string }> = [
  { value: 'system', label: 'System', note: 'Follow this device' },
  { value: 'light', label: 'Light', note: 'Day palette' },
  { value: 'dark', label: 'Dark', note: 'Night palette' },
];

export function DevicePreferencesPanel() {
  const { preferences, setPreference, setThemeMode, setLanguage, resetDevicePreferences, mounted } =
    usePreferences();
  const toast = useToast();

  return (
    <section className="settings-panel" id="playback" aria-labelledby="device-prefs-title">
      <div className="settings-panel-head">
        <div>
          <span className="eyebrow">This device</span>
          <h2 id="device-prefs-title">Appearance and playback</h2>
          <p>These preferences are stored in this browser. They apply immediately and never leave your device.</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            resetDevicePreferences();
            toast('Device preferences reset to system defaults.', 'success');
          }}
        >
          <RotateCcw size={14} /> Reset device
        </button>
      </div>

      <fieldset className="settings-fieldset">
        <legend>Colour theme</legend>
        <div className="segmented" role="group" aria-label="Colour theme">
          {themeOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={preferences.themeMode === option.value ? 'is-active' : ''}
              aria-pressed={preferences.themeMode === option.value}
              onClick={() => setThemeMode(option.value)}
            >
              <strong>{option.label}</strong>
              <small>{option.note}</small>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="settings-grid">
        <label className="field">
          <span className="field-label">Interface language</span>
          <select
            className="select"
            value={mounted ? preferences.language : 'en'}
            onChange={(event) => setLanguage(event.target.value as LanguageId)}
          >
            <option value="en">English (default)</option>
            <option value="sn">chiShona — contextual</option>
            <option value="nd">isiNdebele — contextual</option>
          </select>
          <span className="help-text">
            English is the complete interface. Shona and isiNdebele greetings are contextual pending native-speaker
            validation.
          </span>
        </label>

        <label className="field">
          <span className="field-label">Default playback speed</span>
          <select
            className="select"
            value={preferences.playbackRate}
            onChange={(event) => setPreference('playbackRate', Number(event.target.value))}
          >
            {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
              <option key={rate} value={rate}>
                {rate}× {rate === 1 ? '(normal)' : ''}
              </option>
            ))}
          </select>
          <span className="help-text">Applied when a playable media asset is available.</span>
        </label>
      </div>

      <div className="setting-toggle-list">
        <label className="setting-toggle">
          <span>
            <strong>Autoplay next episode</strong>
            <small>Only when a real next episode and a playable asset exist.</small>
          </span>
          <input
            type="checkbox"
            checked={preferences.autoplay}
            onChange={(event) => setPreference('autoplay', event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Autoplay previews while browsing</strong>
            <small>Off by default. Previews require licensed, processed assets.</small>
          </span>
          <input
            type="checkbox"
            checked={preferences.autoplayPreviews}
            onChange={(event) => setPreference('autoplayPreviews', event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Show captions by default</strong>
            <small>Only tracks supplied by the catalogue can be selected.</small>
          </span>
          <input
            type="checkbox"
            checked={preferences.captionsDefault}
            onChange={(event) => setPreference('captionsDefault', event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Reduce motion</strong>
            <small>Also follows your operating system preference automatically.</small>
          </span>
          <input
            type="checkbox"
            checked={preferences.reduceMotion}
            onChange={(event) => setPreference('reduceMotion', event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Data saver</strong>
            <small>Preference only until a media delivery service exposes quality controls.</small>
          </span>
          <input
            type="checkbox"
            checked={preferences.dataSaver}
            onChange={(event) => setPreference('dataSaver', event.target.checked)}
          />
          <span className="switch" aria-hidden="true" />
        </label>
      </div>

      <p className="settings-footnote">
        Theme, language and recent search data are described in the <Link href="/cookies">cookie notice</Link>. Clearing
        browser storage removes them.
      </p>
    </section>
  );
}

export function ProfileForm({
  profile,
  email,
}: {
  profile: Profile | null;
  email: string | null;
}) {
  const [state, action, pending] = useActionState(updateProfileAction, initialSettingsState);

  return (
    <form action={action} className="settings-form">
      <SettingsStatus state={state} />
      <div className="settings-form-head">
        <span className="avatar avatar-lg">{(profile?.full_name ?? email ?? 'Z').slice(0, 1).toUpperCase()}</span>
        <div>
          <h2>Public profile</h2>
          <p>
            Your username appears in your profile URL. Keep your profile details accurate.
          </p>
        </div>
      </div>

      <div className="form-grid">
        <label className="field">
          <span className="field-label">Display name</span>
          <input
            className="input"
            name="full_name"
            defaultValue={profile?.full_name ?? ''}
            minLength={2}
            maxLength={120}
            required
            aria-invalid={Boolean(state.fieldErrors?.full_name)}
          />
          {state.fieldErrors?.full_name && <span className="form-error">{state.fieldErrors.full_name}</span>}
        </label>
        <label className="field">
          <span className="field-label">Username</span>
          <input
            className="input"
            name="username"
            defaultValue={profile?.username ?? ''}
            pattern="[a-z0-9_]{3,24}"
            maxLength={24}
            required
            aria-invalid={Boolean(state.fieldErrors?.username)}
          />
          {state.fieldErrors?.username ? (
            <span className="form-error">{state.fieldErrors.username}</span>
          ) : (
            <span className="help-text">3–24 lowercase letters, numbers or underscores.</span>
          )}
        </label>
        <label className="field field-full">
          <span className="field-label">Account email</span>
          <input className="input" value={email ?? 'Email not available'} readOnly disabled />
          <span className="help-text">
            Email changes require a verified authentication flow and are not enabled here.
          </span>
        </label>
        <label className="field field-full">
          <span className="field-label">
            Bio <small>Optional</small>
          </span>
          <textarea
            className="textarea"
            name="bio"
            rows={4}
            maxLength={280}
            defaultValue={profile?.bio ?? ''}
            aria-invalid={Boolean(state.fieldErrors?.bio)}
          />
          {state.fieldErrors?.bio && <span className="form-error">{state.fieldErrors.bio}</span>}
        </label>
      </div>

      <div className="settings-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          <Save size={15} /> {pending ? 'Saving…' : 'Save profile'}
        </button>
        {profile?.username && (
          <Link className="btn btn-secondary" href={`/profile/${profile.username}`}>
            <UserRound size={15} /> View public profile
          </Link>
        )}
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, initialSettingsState);
  const [visible, setVisible] = useState(false);

  return (
    <form action={action} className="settings-form">
      <SettingsStatus state={state} />
      <div>
        <h2>Password and security</h2>
        <p>
          Changing your password requires your current password. A successful change is confirmed by the authentication
          service, not simulated locally.
        </p>
      </div>
      <div className="form-grid">
        <label className="field field-full">
          <span className="field-label">Current password</span>
          <input
            className="input"
            type={visible ? 'text' : 'password'}
            name="current_password"
            autoComplete="current-password"
            required
            aria-invalid={Boolean(state.fieldErrors?.current_password)}
          />
          {state.fieldErrors?.current_password && (
            <span className="form-error">{state.fieldErrors.current_password}</span>
          )}
        </label>
        <label className="field">
          <span className="field-label">New password</span>
          <input
            className="input"
            type={visible ? 'text' : 'password'}
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
          />
          {state.fieldErrors?.password && <span className="form-error">{state.fieldErrors.password}</span>}
        </label>
        <label className="field">
          <span className="field-label">Confirm new password</span>
          <input
            className="input"
            type={visible ? 'text' : 'password'}
            name="confirm_password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-invalid={Boolean(state.fieldErrors?.confirm_password)}
          />
          {state.fieldErrors?.confirm_password && (
            <span className="form-error">{state.fieldErrors.confirm_password}</span>
          )}
        </label>
      </div>
      <label className="checkbox-row">
        <input type="checkbox" checked={visible} onChange={(event) => setVisible(event.target.checked)} />
        <span>Show passwords while typing</span>
      </label>
      <div className="settings-actions">
        <button className="btn btn-secondary" type="submit" disabled={pending}>
          <ShieldCheck size={15} /> {pending ? 'Updating…' : 'Change password'}
        </button>
      </div>
    </form>
  );
}

export function AccountPreferencesForm({ initial }: { initial: AccountPreferences }) {
  const [state, action, pending] = useActionState(saveAccountPreferencesAction, initialSettingsState);

  return (
    <form action={action} className="settings-form">
      <SettingsStatus state={state} />
      <div className="settings-form-head">
        <span className="avatar avatar-lg">
          <ShieldCheck size={20} />
        </span>
        <div>
          <h2>Account defaults</h2>
          <p>
            Saved to your account so they can follow you to another device. Writes only succeed if the authentication
            and preferences tables are connected.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <label className="field">
          <span className="field-label">Theme default</span>
          <select className="select" name="theme" defaultValue={initial.theme}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Language default</span>
          <select className="select" name="language" defaultValue={initial.language}>
            <option value="en">English</option>
            <option value="sn">chiShona — contextual</option>
            <option value="nd">isiNdebele — contextual</option>
          </select>
        </label>
        <label className="field">
          <span className="field-label">Playback speed</span>
          <select className="select" name="playback_rate" defaultValue={String(initial.playback_rate)}>
            {[0.75, 1, 1.25, 1.5, 2].map((rate) => (
              <option key={rate} value={rate}>
                {rate}×
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="setting-toggle-list">
        <label className="setting-toggle">
          <span>
            <strong>Autoplay next episode</strong>
            <small>Account default; only used when playable media exists.</small>
          </span>
          <input type="checkbox" name="autoplay" defaultChecked={initial.autoplay} />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Autoplay previews</strong>
            <small>Off by default while browsing.</small>
          </span>
          <input type="checkbox" name="autoplay_previews" defaultChecked={initial.autoplay_previews} />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Captions on by default</strong>
            <small>Only for titles with supplied caption tracks.</small>
          </span>
          <input type="checkbox" name="captions_default" defaultChecked={initial.captions_default} />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Data saver</strong>
            <small>Stored for a future delivery tier; no bandwidth claim is made today.</small>
          </span>
          <input type="checkbox" name="data_saver" defaultChecked={initial.data_saver} />
          <span className="switch" aria-hidden="true" />
        </label>
        <label className="setting-toggle">
          <span>
            <strong>Reduce motion</strong>
            <small>Account default; device preference still takes effect.</small>
          </span>
          <input type="checkbox" name="reduce_motion" defaultChecked={initial.reduce_motion} />
          <span className="switch" aria-hidden="true" />
        </label>
      </div>

      <fieldset className="settings-fieldset">
        <legend>Email preferences</legend>
        <div className="setting-toggle-list">
          <label className="setting-toggle">
            <span>
              <strong>Product updates</strong>
              <small>Product + creator updates.</small>
            </span>
            <input type="checkbox" name="email_product_updates" defaultChecked={initial.email_product_updates} />
            <span className="switch" aria-hidden="true" />
          </label>
          <label className="setting-toggle">
            <span>
              <strong>Creator activity</strong>
              <small>Only relevant when the creator programme opens.</small>
            </span>
            <input type="checkbox" name="email_creator_activity" defaultChecked={initial.email_creator_activity} />
            <span className="switch" aria-hidden="true" />
          </label>
          <label className="setting-toggle is-locked">
            <span>
              <strong>Security messages</strong>
              <small>Always enabled for account security notices. They cannot be turned off.</small>
            </span>
            <input type="checkbox" checked readOnly disabled />
            <span className="switch" aria-hidden="true" />
          </label>
        </div>
      </fieldset>

      <div className="settings-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          <Save size={15} /> {pending ? 'Saving…' : 'Save account defaults'}
        </button>
      </div>
    </form>
  );
}
