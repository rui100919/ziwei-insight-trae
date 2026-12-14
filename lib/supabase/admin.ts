import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * service_role 只能在服务端使用，绕过 RLS；不要把此客户端导入任何客户端组件。
 *
 * 复用一个实例：每次 createClient 都会带走一套新的连接与 TLS 握手，
 * 在单实例 Node 运行时里会明显放大接口延迟（实测同一接口连续调用 7s→23s）。
 * service role 客户端不带用户态，跨请求复用不会串号。
 */
let admin: SupabaseClient | null = null;

export function createAdmin() {
  if (admin) return admin;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase service role environment variables are missing.');
  admin = createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  return admin;
}
