import { NextResponse } from 'next/server';
import { isLang, type Lang } from '@/lib/i18n';
import { createAdmin } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

/**
 * GET /api/synastry/share?token=xxx — 打开别人分享的「对方眼中的你」。
 *
 * 只返回分享时写入的那一段结论；不含分享者的出生资料，也不含任何分数。
 * 过期或不存在一律 404，不区分两者，避免探测。
 */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token')?.trim();
  if (!token || token.length < 16) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  try {
    const admin = createAdmin();
    const { data, error } = await admin
      .from('synastry_shares')
      .select('payload, lang, expires_at')
      .eq('token', token)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
    }

    const payload = (data.payload ?? {}) as { partnerView?: string; lang?: string };
    const lang: Lang = isLang(payload.lang) ? payload.lang : (data.lang as Lang);

    return NextResponse.json({
      partnerView: typeof payload.partnerView === 'string' ? payload.partnerView : '',
      lang,
      expiresAt: data.expires_at,
    });
  } catch {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }
}