import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isLang, type Lang } from '@/lib/i18n';

/**
 * 服务端能确定的语言：?lang= 显式参数优先，其次是 /en、/es、/ko 这类路径前缀。
 * 读不到就返回 null——不要用 Accept-Language 猜，避免把中文用户的首个 HTML 变成英文。
 */
function langFromRequest(request: NextRequest): Lang | null {
  const query = request.nextUrl.searchParams.get('lang');
  if (isLang(query)) return query;
  if (/^\/synastry(?:\/new|\/me)?$/.test(request.nextUrl.pathname)) return 'zh';
  const fromPath = request.nextUrl.pathname.match(/^\/(en|es|ko)(?:\/|$)/)?.[1];
  return isLang(fromPath) ? fromPath : null;
}

export async function middleware(request: NextRequest) {
  // 传给根布局：首屏 <html lang> 与 LangProvider 的初始值都用它，避免先出中文再被客户端改回。
  const lang = langFromRequest(request);
  if (lang) request.headers.set('x-lang', lang);

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|download/android$|api/mobile/events$|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
};
