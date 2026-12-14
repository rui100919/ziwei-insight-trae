import assert from 'node:assert/strict';
import test from 'node:test';
import { E } from '../lib/analytics';

/**
 * 漏斗事件名是对外契约：改名会让历史数据断档，也会让 Plausible 的
 * 自定义目标失效，因此用测试锁死这七个事件。
 */
test('七个漏斗事件命名固定', () => {
  assert.equal(E.PAGE_VIEW, 'page_view');
  assert.equal(E.CTA_CLICK, 'cta_click');
  assert.equal(E.CHART_STARTED, 'chart_started');
  assert.equal(E.CHART_COMPLETED, 'chart_completed');
  assert.equal(E.SIGNUP_COMPLETED, 'signup_completed');
  assert.equal(E.CHECKOUT_STARTED, 'checkout_started');
  assert.equal(E.PURCHASE_SUCCESS, 'purchase_success');
});

test('事件名唯一，避免同一点被重复计数', () => {
  const names = Object.values(E);
  assert.equal(new Set(names).size, names.length);
});