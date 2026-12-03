export type MeetAccessType = 'ACCESS_TYPE_UNSPECIFIED' | 'OPEN' | 'TRUSTED' | 'RESTRICTED';

export interface GoogleMeetSpaceConfig {
  accessType?: MeetAccessType;
  entryPointAccess?: 'ENTRY_POINT_ACCESS_UNSPECIFIED' | 'ALL' | 'CREATOR_APP_ONLY';
}

export interface GoogleMeetSpace {
  name: string;
  meetingUri: string;
  meetingCode: string;
  config?: GoogleMeetSpaceConfig;
  activeConference?: {
    conferenceRecord?: string;
  };
}

export interface GoogleMeetConferenceRecord {
  name: string;
  startTime?: string;
  endTime?: string;
  expireTime?: string;
  space?: string;
}

export const MEET_ACCESS_OPTIONS: {
  value: 'OPEN' | 'TRUSTED' | 'RESTRICTED';
  label: string;
  description: string;
}[] = [
  {
    value: 'OPEN',
    label: 'Open (Anyone with link)',
    description: 'Friends with your study link can join without waiting to knock.',
  },
  {
    value: 'TRUSTED',
    label: 'Trusted (Org & Invited)',
    description: 'Invited classmates and people in your organization join directly.',
  },
  {
    value: 'RESTRICTED',
    label: 'Restricted (Host Admits)',
    description: 'Only invited guests enter directly; everyone else must ask to join.',
  },
];

export function extractMeetSpaceIdentifier(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  // Already a Meet resource name like "spaces/abc123"
  if (/^spaces\/[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return trimmed;
  }

  // Full Google Meet URL like https://meet.google.com/abc-defg-hij
  const urlMatch = trimmed.match(/meet\.google\.com\/([a-z]{3}-[a-z]{4}-[a-z]{3})/i);
  if (urlMatch?.[1]) {
    return `spaces/${urlMatch[1].toLowerCase()}`;
  }

  // Bare meeting code like abc-defg-hij or abcdefghij
  const codeMatch = trimmed.match(/^([a-z]{3})-?([a-z]{4})-?([a-z]{3})$/i);
  if (codeMatch) {
    return `spaces/${codeMatch[1].toLowerCase()}-${codeMatch[2].toLowerCase()}-${codeMatch[3].toLowerCase()}`;
  }

  // Fallback space ID segment
  if (/^[a-zA-Z0-9_-]{6,64}$/.test(trimmed)) {
    return `spaces/${trimmed}`;
  }

  return null;
}

export function formatMeetAccessLabel(accessType?: string): string {
  switch (accessType) {
    case 'OPEN':
      return 'Open (Anyone with link)';
    case 'TRUSTED':
      return 'Trusted (Org & Invited)';
    case 'RESTRICTED':
      return 'Restricted (Host Admits)';
    default:
      return 'Account Default';
  }
}

export function formatMeetTimestamp(iso?: string): string {
  if (!iso) return 'Just now';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

async function parseGoogleMeetResponse<T>(res: Response): Promise<T> {
  const raw = await res.text();
  let parsed: Record<string, unknown> = {};
  if (raw) {
    try {
      parsed = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      parsed = {};
    }
  }

  if (!res.ok) {
    const apiErr = parsed.error as { message?: string; status?: string; code?: number } | undefined;
    if (res.status === 401) {
      throw new Error('AUTH_EXPIRED: Your Google Meet session expired. Please reconnect Google Meet.');
    }
    if (res.status === 403) {
      throw new Error(
        apiErr?.message ||
          'Google Meet permission was denied. Please reconnect Google Meet and grant the requested permissions.'
      );
    }
    throw new Error(apiErr?.message || `Google Meet API request failed (HTTP ${res.status}).`);
  }

  return parsed as T;
}

export async function createGoogleMeetSpace(
  accessToken: string,
  accessType?: 'OPEN' | 'TRUSTED' | 'RESTRICTED'
): Promise<GoogleMeetSpace> {
  const sendCreateRequest = (payload: Record<string, unknown>) =>
    fetch('https://meet.googleapis.com/v2/spaces', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

  const body = accessType
    ? {
        config: {
          accessType,
        },
      }
    : {};

  const res = await sendCreateRequest(body);

  // Consumer @gmail.com accounts or restricted Workspace policies may reject
  // explicit config.accessType on space creation; retry with account default {}.
  if (!res.ok && accessType && (res.status === 400 || res.status === 403)) {
    const fallbackRes = await sendCreateRequest({});
    if (fallbackRes.ok) {
      return parseGoogleMeetResponse<GoogleMeetSpace>(fallbackRes);
    }
  }

  return parseGoogleMeetResponse<GoogleMeetSpace>(res);
}

export async function getGoogleMeetSpace(
  accessToken: string,
  spaceNameOrCode: string
): Promise<GoogleMeetSpace> {
  const resourceName = extractMeetSpaceIdentifier(spaceNameOrCode);
  if (!resourceName) {
    throw new Error('Please enter a valid Google Meet link (meet.google.com/abc-defg-hij) or meeting code.');
  }

  const res = await fetch(`https://meet.googleapis.com/v2/${encodeURI(resourceName)}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return parseGoogleMeetResponse<GoogleMeetSpace>(res);
}

export async function updateGoogleMeetSpaceSettings(
  accessToken: string,
  spaceName: string,
  accessType: 'OPEN' | 'TRUSTED' | 'RESTRICTED'
): Promise<GoogleMeetSpace> {
  const resourceName = extractMeetSpaceIdentifier(spaceName);
  if (!resourceName) {
    throw new Error('Invalid Google Meet space identifier.');
  }

  const res = await fetch(
    `https://meet.googleapis.com/v2/${encodeURI(resourceName)}?updateMask=config.accessType`,
    {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        config: {
          accessType,
        },
      }),
    }
  );

  return parseGoogleMeetResponse<GoogleMeetSpace>(res);
}

export async function endActiveGoogleMeetConference(
  accessToken: string,
  spaceName: string
): Promise<void> {
  const resourceName = extractMeetSpaceIdentifier(spaceName);
  if (!resourceName) {
    throw new Error('Invalid Google Meet space identifier.');
  }

  const res = await fetch(
    `https://meet.googleapis.com/v2/${encodeURI(resourceName)}:endActiveConference`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    }
  );

  await parseGoogleMeetResponse<Record<string, unknown>>(res);
}

export async function listGoogleMeetConferenceRecords(
  accessToken: string,
  pageSize = 6
): Promise<GoogleMeetConferenceRecord[]> {
  const clamped = Math.max(1, Math.min(20, Math.round(pageSize)));
  const res = await fetch(
    `https://meet.googleapis.com/v2/conferenceRecords?pageSize=${clamped}`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  const data = await parseGoogleMeetResponse<{
    conferenceRecords?: GoogleMeetConferenceRecord[];
  }>(res);

  return Array.isArray(data.conferenceRecords) ? data.conferenceRecords : [];
}
