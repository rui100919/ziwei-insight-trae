/**
 * 排盘表单的跨登录暂存（sessionStorage，只在当前标签页有效）。
 *
 * 两个调用方，key 与结构必须完全一致，所以抽成独立模块：
 * - /chart/new：点「生成」遇到未登录时暂存，登录回来自动续跑；
 * - /report/[id]：匿名报告页点「注册后继续」时暂存，注册回来同样续跑。
 */
export const CHART_DRAFT_KEY = 'ziwei_chart_draft_v1';

export type ChartDraft = {
  mode: 'new';
  full: boolean;
  label: string;
  birthDate: string;
  birthTime: string;
  timeKnown: boolean;
  birthPlace: string;
  timezone: string;
  longitude: string;
  cityPicked: boolean;
  pickedCityTz: string;
  gender: 'male' | 'female';
  saveAsProfile: boolean;
};

export function writeChartDraft(draft: ChartDraft) {
  try {
    window.sessionStorage.setItem(CHART_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 隐私模式下无法访问存储时忽略：最多是登录后要重填一次。
  }
}

export function readChartDraft(): ChartDraft | null {
  try {
    const raw = window.sessionStorage.getItem(CHART_DRAFT_KEY);
    const draft = raw ? (JSON.parse(raw) as ChartDraft) : null;
    return draft && draft.mode === 'new' && draft.birthDate && draft.birthPlace ? draft : null;
  } catch {
    return null;
  }
}

export function clearChartDraft() {
  try {
    window.sessionStorage.removeItem(CHART_DRAFT_KEY);
  } catch {
    // 同上，忽略即可。
  }
}