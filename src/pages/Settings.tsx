import { useState } from 'react';
import { useSources } from '../context/useSources';
import { useGameCache } from '../context/useGameCache';
import type { Source, SteamSource, RommSource } from '../types';
import './Settings.css';

type AddFormType = 'steam' | 'romm' | null;

const EMPTY_STEAM = { name: '', apiKey: '', steamId: '' };
const EMPTY_ROMM = { name: '', serverUrl: '', username: '', password: '' };

function formatLastScanned(iso?: string): string {
  if (!iso) return 'Never scanned';
  const d = new Date(iso);
  return `Last scanned: ${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

function getScanStatusText(
  isScanning: boolean,
  scanError: string | undefined,
  lastScannedIso: string | undefined,
): string {
  if (isScanning) return 'Scanning…';
  if (scanError) return `⚠️ ${scanError}`;
  return formatLastScanned(lastScannedIso);
}

export default function Settings() {
  const { sources, addSource, removeSource, toggleSource, updateSource } =
    useSources();
  const { rescanSource, scanState, lastScanned } = useGameCache();
  const [addingType, setAddingType] = useState<AddFormType>(null);
  const [steamForm, setSteamForm] = useState(EMPTY_STEAM);
  const [rommForm, setRommForm] = useState(EMPTY_ROMM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');

  function handleAddSteam(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!steamForm.name.trim()) return setFormError('Name is required.');
    if (!steamForm.apiKey.trim()) return setFormError('API key is required.');
    if (!steamForm.steamId.trim()) return setFormError('Steam ID is required.');

    if (editingId) {
      updateSource(editingId, {
        ...steamForm,
        type: 'steam',
        enabled: true,
      } as Partial<SteamSource>);
      setEditingId(null);
    } else {
      addSource({ ...steamForm, type: 'steam', enabled: true });
    }

    setSteamForm(EMPTY_STEAM);
    setAddingType(null);
  }

  function handleAddRomm(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');
    if (!rommForm.name.trim()) return setFormError('Name is required.');
    if (!rommForm.serverUrl.trim())
      return setFormError('Server URL is required.');
    if (!rommForm.username.trim()) return setFormError('Username is required.');

    if (editingId) {
      updateSource(editingId, {
        ...rommForm,
        type: 'romm',
        enabled: true,
      } as Partial<RommSource>);
      setEditingId(null);
    } else {
      addSource({ ...rommForm, type: 'romm', enabled: true });
    }

    setRommForm(EMPTY_ROMM);
    setAddingType(null);
  }

  function handleEdit(source: Source) {
    setEditingId(source.id);
    if (source.type === 'steam') {
      setSteamForm({
        name: source.name,
        apiKey: source.apiKey,
        steamId: source.steamId,
      });
      setAddingType('steam');
    } else {
      setRommForm({
        name: source.name,
        serverUrl: source.serverUrl,
        username: source.username,
        password: source.password,
      });
      setAddingType('romm');
    }
  }

  function handleCancel() {
    setAddingType(null);
    setEditingId(null);
    setSteamForm(EMPTY_STEAM);
    setRommForm(EMPTY_ROMM);
    setFormError('');
  }

  return (
    <div className="settings">
      <h1 className="settings-heading">Settings</h1>

      <section className="settings-section">
        <div className="settings-section-header">
          <h2>Game Sources</h2>
          {!addingType && (
            <div className="add-source-buttons">
              <button
                className="btn btn-primary"
                onClick={() => setAddingType('steam')}
              >
                + Add Steam
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => setAddingType('romm')}
              >
                + Add RomM
              </button>
            </div>
          )}
        </div>

        {addingType === 'steam' && (
          <form className="source-form" onSubmit={handleAddSteam}>
            <h3 className="form-title">
              {editingId ? 'Edit Steam Source' : 'Add Steam Source'}
            </h3>
            <p className="form-help">
              You need a{' '}
              <a
                href="https://steamcommunity.com/dev/apikey"
                target="_blank"
                rel="noreferrer"
                className="form-link"
              >
                Steam Web API key
              </a>{' '}
              and your 64-bit Steam ID.
            </p>
            {formError && <p className="form-error">{formError}</p>}
            <div className="form-field">
              <label>Display Name</label>
              <input
                type="text"
                placeholder="My Steam Library"
                value={steamForm.name}
                onChange={(e) =>
                  setSteamForm({ ...steamForm, name: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Steam API Key</label>
              <input
                type="password"
                placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
                value={steamForm.apiKey}
                onChange={(e) =>
                  setSteamForm({ ...steamForm, apiKey: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Steam ID (64-bit)</label>
              <input
                type="text"
                placeholder="76561198XXXXXXXXX"
                value={steamForm.steamId}
                onChange={(e) =>
                  setSteamForm({ ...steamForm, steamId: e.target.value })
                }
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Add Source'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {addingType === 'romm' && (
          <form className="source-form" onSubmit={handleAddRomm}>
            <h3 className="form-title">
              {editingId ? 'Edit RomM Source' : 'Add RomM Source'}
            </h3>
            <p className="form-help">
              Connect to your self-hosted{' '}
              <a
                href="https://romm.app"
                target="_blank"
                rel="noreferrer"
                className="form-link"
              >
                RomM
              </a>{' '}
              instance.
            </p>
            {formError && <p className="form-error">{formError}</p>}
            <div className="form-field">
              <label>Display Name</label>
              <input
                type="text"
                placeholder="My RomM Library"
                value={rommForm.name}
                onChange={(e) =>
                  setRommForm({ ...rommForm, name: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Server URL</label>
              <input
                type="url"
                placeholder="https://romm.example.com"
                value={rommForm.serverUrl}
                onChange={(e) =>
                  setRommForm({ ...rommForm, serverUrl: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Username</label>
              <input
                type="text"
                placeholder="admin"
                value={rommForm.username}
                onChange={(e) =>
                  setRommForm({ ...rommForm, username: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={rommForm.password}
                onChange={(e) =>
                  setRommForm({ ...rommForm, password: e.target.value })
                }
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Save Changes' : 'Add Source'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {sources.length === 0 && !addingType && (
          <p className="settings-empty">
            No sources added yet. Add Steam or RomM to start building your
            library.
          </p>
        )}

        <div className="source-list">
          {sources.map((source) => {
            const isScanning = scanState[source.id]?.loading ?? false;
            const scanError = scanState[source.id]?.error;
            return (
              <div
                key={source.id}
                className={`source-card${source.enabled ? '' : ' source-card--disabled'}`}
              >
                <div className="source-card-icon">
                  {source.type === 'steam' ? '🎮' : '🕹️'}
                </div>
                <div className="source-card-info">
                  <span className="source-card-name">{source.name}</span>
                  <span className="source-card-type">
                    {source.type === 'steam' ? 'Steam' : 'RomM'}
                    {source.type === 'steam' &&
                      ` · ID: ${source.steamId.slice(0, 6)}…`}
                    {source.type === 'romm' && ` · ${source.serverUrl}`}
                  </span>
                  <span
                    className="source-card-scanned"
                    title={scanError}
                  >
                    {getScanStatusText(isScanning, scanError, lastScanned[source.id])}
                  </span>
                </div>
                <div className="source-card-actions">
                  <button
                    className="btn btn-rescan btn-sm"
                    onClick={() => rescanSource(source.id)}
                    disabled={isScanning}
                    title="Fetch latest games from this source"
                  >
                    {isScanning ? (
                      <>
                        <span className="spinner spinner--xs" />
                        Scanning…
                      </>
                    ) : (
                      '↺ Rescan'
                    )}
                  </button>
                  <button
                    className={`toggle-btn${source.enabled ? ' toggle-btn--on' : ''}`}
                    onClick={() => toggleSource(source.id)}
                    title={source.enabled ? 'Disable source' : 'Enable source'}
                  >
                    {source.enabled ? 'Enabled' : 'Disabled'}
                  </button>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleEdit(source)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeSource(source.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
