import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shouldRevokeDodoRefund } from '../lib/dodo-refund';

const refund = { payment_id: 'pay_test', status: 'succeeded' };

test('Dodo explicitly successful full refund revokes access', async () => {
  assert.equal(await shouldRevokeDodoRefund({ ...refund, is_partial: false }, async () => {
    throw new Error('Explicit full refund needs no extra provider request');
  }), true);
});

test('Dodo partial or ambiguous refund only revokes if provider confirms full refund', async () => {
  for (const is_partial of [true, undefined, null]) {
    assert.equal(await shouldRevokeDodoRefund({ ...refund, is_partial }, async () => 'partial'), false);
    assert.equal(await shouldRevokeDodoRefund({ ...refund, is_partial }, async () => null), false);
    assert.equal(await shouldRevokeDodoRefund({ ...refund, is_partial }, async id => {
      assert.equal(id, refund.payment_id);
      return 'full';
    }), true);
  }
});

test('Dodo pending, failed or unidentified refund does not revoke access', async () => {
  for (const invalid of [{ ...refund, status: 'pending' }, { ...refund, status: 'failed' }, { ...refund, payment_id: '' }]) {
    assert.equal(await shouldRevokeDodoRefund({ ...invalid, is_partial: false }, async () => {
      throw new Error('Invalid refund should not fetch payment');
    }), false);
  }
});
