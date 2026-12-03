import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGoogleMeetSpace,
  extractMeetSpaceIdentifier,
  formatMeetAccessLabel,
  MEET_ACCESS_OPTIONS,
} from './googleMeet';

test('extractMeetSpaceIdentifier parses Meet URLs, meeting codes, and resource names cleanly', () => {
  assert.equal(
    extractMeetSpaceIdentifier('https://meet.google.com/abc-defg-hij'),
    'spaces/abc-defg-hij'
  );
  assert.equal(
    extractMeetSpaceIdentifier('ABC-DEFG-HIJ'),
    'spaces/abc-defg-hij'
  );
  assert.equal(
    extractMeetSpaceIdentifier('abcdefghij'),
    'spaces/abc-defg-hij'
  );
  assert.equal(
    extractMeetSpaceIdentifier('spaces/mySpace_123'),
    'spaces/mySpace_123'
  );
  assert.equal(extractMeetSpaceIdentifier('   '), null);
});

test('formatMeetAccessLabel maps Google Meet access types to readable labels', () => {
  assert.equal(MEET_ACCESS_OPTIONS.length, 3);
  assert.equal(formatMeetAccessLabel('OPEN'), 'Open (Anyone with link)');
  assert.equal(formatMeetAccessLabel('TRUSTED'), 'Trusted (Org & Invited)');
  assert.equal(formatMeetAccessLabel('RESTRICTED'), 'Restricted (Host Admits)');
  assert.equal(formatMeetAccessLabel(undefined), 'Account Default');
});

test('createGoogleMeetSpace retries with account default {} when explicit accessType returns 403', async () => {
  const originalFetch = globalThis.fetch;
  const bodies: string[] = [];
  globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
    bodies.push(String(init?.body ?? ''));
    if (bodies.length === 1) {
      return new Response(JSON.stringify({ error: { message: 'Permission denied for accessType' } }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(
      JSON.stringify({
        name: 'spaces/abc-defg-hij',
        meetingUri: 'https://meet.google.com/abc-defg-hij',
        meetingCode: 'abc-defg-hij',
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const space = await createGoogleMeetSpace('test-token', 'OPEN');
    assert.equal(space.meetingCode, 'abc-defg-hij');
    assert.deepEqual(bodies, [JSON.stringify({ config: { accessType: 'OPEN' } }), '{}']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
