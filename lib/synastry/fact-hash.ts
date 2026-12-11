import { createHash } from 'node:crypto';
import type { ChartInput } from '@/lib/engine';

/**
 * 出生资料的规范化哈希，仅用于报告去重与幂等。
 * 只保留参与排盘的字段，不含姓名等可识别信息；原文不入库。
 */
export function factHash(birth: ChartInput): string {
  const canonical = [
    birth.birthDate,
    birth.birthTime ?? '',
    birth.timeKnown ? 1 : 0,
    birth.birthPlace,
    birth.timezone,
  ]
    .join('|')
    .toLowerCase();
  return createHash('sha256').update(canonical).digest('hex');
}