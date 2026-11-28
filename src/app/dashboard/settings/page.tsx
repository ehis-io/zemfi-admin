'use client';

import React, { useState } from 'react';
import { useAdmin } from '../../../components/AdminContext';
import { PageHeader } from '../../../components/PageHeader';
import { Card } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Alert } from '../../../components/ui/Feedback';
import { useToast } from '../../../components/ui/Toast';
import { api, friendlyErrorMessage } from '../../../lib/api';
import { setToken } from '../../../lib/auth';
import type { LoginResult, TotpSetup } from '../../../lib/types';

/**
 * The signed-in admin's own account. For now that is two-factor sign-in:
 * set up with an authenticator app, then confirmed with a code from it.
 * There is no QR code (no QR library in the console): the secret is shown
 * for manual entry, and the otpauth link opens an authenticator app on the
 * same device.
 */
export default function SettingsPage() {
  const { admin } = useAdmin();
  const toast = useToast();
  const [enabled, setEnabled] = useState(admin.totpEnabled);
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    try {
      setSetup(await api.post<TotpSetup>('/admin/auth/2fa/setup'));
      setCode('');
    } catch (err: unknown) {
      toast.error(friendlyErrorMessage(err, 'Could not start two-factor setup.'));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      // The session this page was opened with stops working once two-factor
      // is on; the confirm hands back the one to use instead.
      const result = await api.post<LoginResult>('/admin/auth/2fa/confirm', { code });
      setToken(result.accessToken);
      setEnabled(true);
      setSetup(null);
      toast.success('Two-factor authentication is on.');
    } catch (err: unknown) {
      toast.error(friendlyErrorMessage(err, 'That code did not work.'));
      setCode('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Settings" description={admin.email} />

      <Card
        title="Two-factor authentication"
        actions={enabled ? <Badge tone="success">On</Badge> : <Badge tone="neutral">Off</Badge>}
      >
        <div className="space-y-4 p-5 text-sm">
          {enabled ? (
            <p className="text-muted">
              Signing in asks for a code from your authenticator app. Lost it? Ask an owner to
              reset your two-factor, then set it up again.
            </p>
          ) : !setup ? (
            <>
              <p className="text-muted">
                Ask for a code from an authenticator app (Google Authenticator, 1Password, Authy)
                as well as your password when you sign in.
              </p>
              <Button onClick={() => void start()} isLoading={busy}>
                Set up two-factor
              </Button>
            </>
          ) : (
            <form onSubmit={confirm} className="space-y-4">
              <ol className="list-decimal space-y-2 pl-5 text-muted">
                <li>
                  In your authenticator app, add an account and enter this key (or{' '}
                  <a className="text-primary-soft underline" href={setup.otpauthUrl}>
                    open it in the app
                  </a>{' '}
                  on this device):
                  <p className="mt-1 break-all font-mono text-base tracking-wider text-foreground select-all">
                    {setup.secret}
                  </p>
                </li>
                <li>Type the 6-digit code it shows.</li>
              </ol>
              <Input
                label="Code"
                name="totp-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123456"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
              />
              <Alert tone="info">Keep the key private. Anyone with it can make your codes.</Alert>
              <div className="flex gap-2">
                <Button type="submit" isLoading={busy} disabled={code.length !== 6}>
                  Turn on
                </Button>
                <Button type="button" variant="ghost" onClick={() => setSetup(null)} disabled={busy}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </div>
      </Card>
    </>
  );
}
