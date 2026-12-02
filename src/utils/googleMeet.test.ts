import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
