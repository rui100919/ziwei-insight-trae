import assert from 'node:assert/strict';
import test from 'node:test';
import { chartValidationFailure, chartRequestFailure } from '../lib/chart-funnel';
import { E } from '../lib/analytics-events';
import { safeAnalyticsProps } from '../lib/analytics-props';

const valid = { mode: 'new' as const, selectedId: '', birthDate: '2000-02-29', birthPlace: 'London', timezone: 'Europe/London', cityPicked: true, longitude: '-0.12' };
test('valid, uncertain-hour eligible, and manually geocoded form inputs pass', () => {
  assert.equal(chartValidationFailure(valid), null);
  assert.equal(chartValidationFailure({ ...valid, mode: 'select', selectedId: 'id' }), null);
  assert.equal(chartValidationFailure({ ...valid, cityPicked: false, longitude: '0' }), null);
});
test('missing date, impossible calendar dates, empty city and unselected city produce fixed reasons', () => {
  for (const birthDate of ['', '1990-06-', '1900-02-29', '2020-04-31', '2020-13-01', '2020-00-01', '0000-01-01', '2020-01-00']) {
    assert.equal(chartValidationFailure({ ...valid, birthDate }), 'birth_date_invalid', birthDate);
  }
  assert.equal(chartValidationFailure({ ...valid, mode: 'select' }), 'profile_required');
  assert.equal(chartValidationFailure({ ...valid, birthPlace: ' ' }), 'place_timezone_required');
  assert.equal(chartValidationFailure({ ...valid, timezone: '' }), 'place_timezone_required');
  assert.equal(chartValidationFailure({ ...valid, cityPicked: false, longitude: '' }), 'city_not_selected');
});
test('request failure telemetry allowlists error codes and does not forward arbitrary details', () => {
  for (const error of ['example@fake.test', 'INVALID_REQUEST with user input', { birthDate: '2000-01-01' }, null, undefined]) {
    assert.equal(chartRequestFailure(error), 'http_error');
  }
  assert.equal(chartRequestFailure('RATE_LIMITED'), 'RATE_LIMITED');
  assert.equal(chartRequestFailure('NEED_LOGIN'), 'NEED_LOGIN');
});
test('old completion/start event strings stay stable and diagnostics are separate', () => {
  assert.equal(E.CHART_STARTED, 'chart_started');
  assert.equal(E.CHART_COMPLETED, 'chart_completed');
  assert.equal(E.CHART_SUBMIT_ATTEMPT, 'chart_submit_attempt');
  assert.equal(E.CHART_VALIDATION_FAILED, 'chart_validation_failed');
  assert.equal(E.CHART_REQUEST_STARTED, 'chart_request_started');
  assert.equal(E.CHART_REQUEST_FAILED, 'chart_request_failed');
  assert.equal(E.CHART_CACHE_REUSED, 'chart_cache_reused');
});

test('analytics props contain only fixed categories and bounded HTTP status', () => {
  assert.deepEqual(safeAnalyticsProps({
    mode: 'new', reason: 'INVALID_REQUEST', status: 400, cache: 'local', network: 'reddit',
    birthDate: '2000-02-29', email: 'x@example.test', key: 'someone@example.test', provider: 'arbitrary-secret',
  }), { mode: 'new', reason: 'INVALID_REQUEST', status: 400, cache: 'local', network: 'reddit' });
  assert.deepEqual(safeAnalyticsProps({ status: 123456, network: 'myemail@example.test', toString: 'x' }), {});
});
