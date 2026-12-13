-- 收紧支付 RPC 的执行权限
--
-- 背景：Supabase 对 postgres 角色设置了默认权限，函数创建时会自动把 EXECUTE
-- 授予 anon / authenticated。001 起各迁移只写了 `revoke ... from public`，
-- 而 public 与 anon 是两个不同的授权对象，因此这两支函数一直可被前端直接调用：
-- 登录用户拿到自己的 pending 订单 ID 与金额后即可直接调用发货，绕过真实支付。
--
-- 这两支函数只由服务端用 service_role 调用（lib/dodo.ts、支付回调、成功页兜底查询），
-- 前端不涉及，收回 anon / authenticated 不影响任何业务流程。

revoke execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) from anon, authenticated;
revoke execute on function public.refund_checkout(text) from anon, authenticated;

grant execute on function public.fulfill_checkout(uuid, text, numeric, text, numeric) to service_role;
grant execute on function public.refund_checkout(text) to service_role;