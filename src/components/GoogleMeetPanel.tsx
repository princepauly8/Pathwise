import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  PhoneOff,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import {
  clearMeetAccessToken,
  getMeetAccessToken,
  initMeetAuth,
  signInWithGoogleMeet,
} from '../firebase';
import {
  createGoogleMeetSpace,
  endActiveGoogleMeetConference,
  formatMeetAccessLabel,
  formatMeetTimestamp,
  getGoogleMeetSpace,
  listGoogleMeetConferenceRecords,
  MEET_ACCESS_OPTIONS,
  updateGoogleMeetSpaceSettings,
  type GoogleMeetConferenceRecord,
  type GoogleMeetSpace,
} from '../utils/googleMeet';

interface GoogleMeetPanelProps {
  subject: string;
  compact?: boolean;
  onShareMeetLinkToChat?: (meetingUri: string, meetingCode: string) => void;
}

interface PendingMeetConfirmation {
  kind: 'update-settings' | 'end-conference';
  space: GoogleMeetSpace;
  nextAccessType?: 'OPEN' | 'TRUSTED' | 'RESTRICTED';
}

export const GoogleMeetPanel: React.FC<GoogleMeetPanelProps> = ({
  subject,
  compact = false,
  onShareMeetLinkToChat,
}) => {
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);

  const [selectedAccessType, setSelectedAccessType] = useState<'OPEN' | 'TRUSTED' | 'RESTRICTED'>(
    'OPEN'
  );
  const [activeSpace, setActiveSpace] = useState<GoogleMeetSpace | null>(null);
  const [lookupInput, setLookupInput] = useState<string>('');
  const [recentRecords, setRecentRecords] = useState<GoogleMeetConferenceRecord[]>([]);
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(false);

  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [copiedUri, setCopiedUri] = useState<boolean>(false);
  const [sharedToChat, setSharedToChat] = useState<boolean>(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingMeetConfirmation | null>(null);

  const loadRecentConferences = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride ?? (await getMeetAccessToken());
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingRecords(true);
    try {
      const records = await listGoogleMeetConferenceRecords(token, 5);
      setRecentRecords(records);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load recent Google Meet sessions.';
      if (msg.startsWith('AUTH_EXPIRED:')) {
        clearMeetAccessToken();
        setNeedsAuth(true);
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setIsLoadingRecords(false);
    }
  }, []);

  useEffect(() => {
    const unsub = initMeetAuth(
      (user, token) => {
        setNeedsAuth(false);
        setConnectedEmail(user.email || user.displayName || 'Google Account');
        void loadRecentConferences(token);
      },
      () => {
        setNeedsAuth(true);
        setConnectedEmail(null);
      }
    );
    return unsub;
  }, [loadRecentConferences]);

  const handleConnectGoogleMeet = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setIsConnecting(true);
    try {
      const result = await signInWithGoogleMeet();
      if (result.accessToken) {
        setNeedsAuth(false);
        setConnectedEmail(result.user.email || result.user.displayName || 'Google Account');
        setStatusMsg('Google Meet connected. You can now create and manage live study meetings.');
        await loadRecentConferences(result.accessToken);
      } else {
        setNeedsAuth(true);
        setErrorMsg('Google did not return a Meet access token. Please try signing in again.');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg('Sign-in was cancelled before Google Meet permissions were granted.');
      } else {
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to connect Google Meet right now.'
        );
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const handleCreateMeetSpace = async () => {
    const token = await getMeetAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    setErrorMsg(null);
    setStatusMsg(null);
    setIsCreating(true);
    try {
      const space = await createGoogleMeetSpace(token, selectedAccessType);
      setActiveSpace(space);
      setStatusMsg(`Created Google Meet room ${space.meetingCode} for ${subject}.`);
      setSharedToChat(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create Google Meet space.';
      if (msg.startsWith('AUTH_EXPIRED:')) {
        clearMeetAccessToken();
        setNeedsAuth(true);
      }
      setErrorMsg(msg.replace(/^AUTH_EXPIRED:\s*/, ''));
    } finally {
      setIsCreating(false);
    }
  };

  const handleLookupSpace = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = await getMeetAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return;
    }
    if (!lookupInput.trim()) return;
    setErrorMsg(null);
    setStatusMsg(null);
    setIsLookingUp(true);
    try {
      const space = await getGoogleMeetSpace(token, lookupInput);
      setActiveSpace(space);
      setStatusMsg(`Loaded Google Meet space ${space.meetingCode || space.name}.`);
      setLookupInput('');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to inspect Google Meet space.';
      if (msg.startsWith('AUTH_EXPIRED:')) {
        clearMeetAccessToken();
        setNeedsAuth(true);
      }
      setErrorMsg(msg.replace(/^AUTH_EXPIRED:\s*/, ''));
    } finally {
      setIsLookingUp(false);
    }
  };

  const executeConfirmedMutation = async () => {
    if (!pendingConfirm) return;
    const token = await getMeetAccessToken();
    if (!token) {
      setPendingConfirm(null);
      setNeedsAuth(true);
      return;
    }

    setIsMutating(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      if (pendingConfirm.kind === 'update-settings' && pendingConfirm.nextAccessType) {
        const updated = await updateGoogleMeetSpaceSettings(
          token,
          pendingConfirm.space.name,
          pendingConfirm.nextAccessType
        );
        setActiveSpace(updated);
        setStatusMsg(
          `Updated Meet access settings to "${formatMeetAccessLabel(pendingConfirm.nextAccessType)}".`
        );
      } else if (pendingConfirm.kind === 'end-conference') {
        await endActiveGoogleMeetConference(token, pendingConfirm.space.name);
        const refreshed = await getGoogleMeetSpace(token, pendingConfirm.space.name).catch(
          () => pendingConfirm.space
        );
        setActiveSpace(refreshed);
        setStatusMsg('Ended the active Google Meet conference for this space.');
        await loadRecentConferences(token);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to update Google Meet space.';
      if (msg.startsWith('AUTH_EXPIRED:')) {
        clearMeetAccessToken();
        setNeedsAuth(true);
      }
      setErrorMsg(msg.replace(/^AUTH_EXPIRED:\s*/, ''));
    } finally {
      setIsMutating(false);
      setPendingConfirm(null);
    }
  };

  const handleCopyUri = async () => {
    if (!activeSpace?.meetingUri) return;
    try {
      await navigator.clipboard.writeText(activeSpace.meetingUri);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 1800);
    } catch {
      setErrorMsg('Unable to copy link automatically. You can copy the Meet link manually.');
    }
  };

  const handleShareToChat = () => {
    if (!activeSpace?.meetingUri || !onShareMeetLinkToChat) return;
    onShareMeetLinkToChat(activeSpace.meetingUri, activeSpace.meetingCode);
    setSharedToChat(true);
    window.setTimeout(() => setSharedToChat(false), 2500);
  };

  return (
    <section
      aria-label="Google Meet Study Sessions"
      data-testid="google-meet-panel"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center shrink-0">
            <Video className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] dark:text-slate-100">
                Google Meet Study Calls
              </h2>
              {!needsAuth && connectedEmail && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  Connected as {connectedEmail}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Create instant Google Meet links for {subject} group study, control who can join, or
              review your recent study call history.
            </p>
          </div>
        </div>

        {!needsAuth && (
          <button
            type="button"
            onClick={() => void loadRecentConferences()}
            disabled={isLoadingRecords}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isLoadingRecords ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            Refresh Calls
          </button>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          data-testid="google-meet-error"
          className="rounded-lg border border-red-200 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs sm:text-sm text-red-800 dark:text-red-300 flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600 dark:text-red-400" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div
          data-testid="google-meet-status"
          className="rounded-lg border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/35 px-4 py-2.5 text-xs sm:text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2"
        >
          <Check className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Auth Gate for Google Meet */}
      {needsAuth ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 max-w-xl">
            <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
              Connect Google Meet to start HD study calls
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in with Google to grant Pathwise permission to create Google Meet links, inspect
              your meeting rooms, and adjust call access settings. Your token stays in memory only.
            </p>
          </div>

          <button
            type="button"
            data-testid="google-meet-signin-btn"
            disabled={isConnecting}
            onClick={handleConnectGoogleMeet}
            className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium text-[#1F1F1F] dark:text-slate-100 shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            {isConnecting ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
            ) : (
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-4 h-4 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
            )}
            <span>{isConnecting ? 'Connecting Google Meet...' : 'Sign in with Google'}</span>
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Create & Inspect Grid */}
          <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-2'} gap-4`}>
            {/* Instant Create Space */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 p-4 space-y-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7] dark:text-sky-400">
                  Instant Study Link
                </p>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                  Create a New Google Meet Space
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="meet-access-select"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Who can join directly
                </label>
                <select
                  id="meet-access-select"
                  value={selectedAccessType}
                  onChange={(e) =>
                    setSelectedAccessType(e.target.value as 'OPEN' | 'TRUSTED' | 'RESTRICTED')
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100"
                >
                  {MEET_ACCESS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                data-testid="google-meet-create-btn"
                disabled={isCreating}
                onClick={handleCreateMeetSpace}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Creating Google Meet...
                  </>
                ) : (
                  <>
                    <Video className="w-4 h-4" aria-hidden="true" />
                    Create Google Meet Space
                  </>
                )}
              </button>
            </div>

            {/* Inspect Existing Space */}
            <form
              onSubmit={handleLookupSpace}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/50 p-4 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Manage Existing Call
                  </p>
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                    Inspect a Google Meet Code or Link
                  </p>
                </div>

                <input
                  type="text"
                  data-testid="google-meet-lookup-input"
                  value={lookupInput}
                  onChange={(e) => setLookupInput(e.target.value)}
                  placeholder="meet.google.com/abc-defg-hij or abc-defg-hij"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-[#0F172A] dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#0284C7] dark:focus:border-sky-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isLookingUp || !lookupInput.trim()}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F172A] dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-55 rounded-lg transition-colors cursor-pointer"
              >
                {isLookingUp ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Checking Meet Space...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" aria-hidden="true" />
                    Inspect Meet Space
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Active / Inspected Google Meet Space Card */}
          {activeSpace && (
            <div
              data-testid="google-meet-active-space"
              className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 sm:p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Active Google Meet Space
                  </p>
                  <p className="font-mono text-base sm:text-lg font-bold text-[#0F172A] dark:text-slate-100 truncate">
                    {activeSpace.meetingCode || activeSpace.name}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {activeSpace.meetingUri}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={activeSpace.meetingUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                  >
                    <span>Join Google Meet</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyUri}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0F172A] dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    {copiedUri ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        Copy Link
                      </>
                    )}
                  </button>

                  {onShareMeetLinkToChat && (
                    <button
                      type="button"
                      onClick={handleShareToChat}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                      {sharedToChat ? 'Shared to Chat' : 'Share in Room Chat'}
                    </button>
                  )}
                </div>
              </div>

              {/* Space Settings & End Conference Controls (Explicit Confirmation Required) */}
              <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Settings2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                  <span className="text-slate-600 dark:text-slate-300">
                    Access:{' '}
                    <strong className="text-[#0F172A] dark:text-slate-100">
                      {formatMeetAccessLabel(activeSpace.config?.accessType)}
                    </strong>
                  </span>
                  <div className="inline-flex items-center gap-1">
                    {(['OPEN', 'TRUSTED', 'RESTRICTED'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        disabled={isMutating || activeSpace.config?.accessType === level}
                        onClick={() =>
                          setPendingConfirm({
                            kind: 'update-settings',
                            space: activeSpace,
                            nextAccessType: level,
                          })
                        }
                        className={`px-2 py-1 rounded-md border text-[11px] font-semibold transition-colors cursor-pointer ${
                          activeSpace.config?.accessType === level
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                {activeSpace.activeConference?.conferenceRecord && (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() =>
                      setPendingConfirm({
                        kind: 'end-conference',
                        space: activeSpace,
                      })
                    }
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                  >
                    <PhoneOff className="w-3.5 h-3.5" aria-hidden="true" />
                    End Active Call
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Recent Conference Records */}
          {!compact && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recent Google Meet Study Conferences
                </p>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {recentRecords.length} recent
                </span>
              </div>

              {isLoadingRecords ? (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/40 p-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0284C7]" aria-hidden="true" />
                  Loading your recent Google Meet sessions...
                </div>
              ) : recentRecords.length === 0 ? (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/40 p-4 text-xs text-slate-500 dark:text-slate-400">
                  No recent Google Meet conference records found yet. Create a space above to start
                  your first group study call.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recentRecords.map((rec) => {
                    const isLive = Boolean(rec.startTime && !rec.endTime);
                    return (
                      <div
                        key={rec.name}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-950/40 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-mono font-semibold text-[#0F172A] dark:text-slate-100 truncate">
                            {rec.space || rec.name}
                          </p>
                          <p className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                            <span>
                              {formatMeetTimestamp(rec.startTime)}
                              {rec.endTime ? ` → ${formatMeetTimestamp(rec.endTime)}` : ''}
                            </span>
                          </p>
                        </div>
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${
                            isLive
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {isLive ? 'Live Now' : 'Ended'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mandatory User Confirmation Dialog for Mutating Google Meet Operations */}
      {pendingConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="meet-confirm-title"
          data-testid="google-meet-confirm-dialog"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Confirm Google Meet Change
                </p>
                <h3
                  id="meet-confirm-title"
                  className="font-display text-lg font-semibold text-[#0F172A] dark:text-slate-100"
                >
                  {pendingConfirm.kind === 'end-conference'
                    ? 'End Active Google Meet Call?'
                    : 'Update Google Meet Access Settings?'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                aria-label="Cancel confirmation"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {pendingConfirm.kind === 'end-conference' ? (
                <>
                  This will immediately disconnect all participants currently in Google Meet space{' '}
                  <strong className="font-mono text-[#0F172A] dark:text-slate-100">
                    {pendingConfirm.space.meetingCode || pendingConfirm.space.name}
                  </strong>
                  . Are you sure you want to end the active conference?
                </>
              ) : (
                <>
                  This will update Google Meet space{' '}
                  <strong className="font-mono text-[#0F172A] dark:text-slate-100">
                    {pendingConfirm.space.meetingCode || pendingConfirm.space.name}
                  </strong>{' '}
                  so its access setting becomes{' '}
                  <strong className="text-[#0F172A] dark:text-slate-100">
                    {formatMeetAccessLabel(pendingConfirm.nextAccessType)}
                  </strong>
                  .
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isMutating}
                onClick={() => setPendingConfirm(null)}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isMutating}
                onClick={executeConfirmedMutation}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white rounded-lg cursor-pointer disabled:opacity-60 ${
                  pendingConfirm.kind === 'end-conference'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#0284C7] hover:bg-[#0369A1]'
                }`}
              >
                {isMutating && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                <span>
                  {pendingConfirm.kind === 'end-conference'
                    ? 'Confirm End Call'
                    : 'Confirm Update'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
