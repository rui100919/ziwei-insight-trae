'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { StatusBadge } from '@/components/StatusBadge';
import { LogoMark } from '@/components/Logo';
import { useLang } from '@/components/LangProvider';
import { SYNASTRY_UI } from '@/lib/synastry/ui-strings';
import { trackPaidOnce } from '@/lib/analytics';
import type { Lang } from '@/lib/i18n';

type Status = 'checking' | 'processing' | 'unlocked' | 'failed';

const S: Record<Lang, {
  paid: string; unlocked: string; unlockedDesc: string; genNow: string; viewLater: string;
  failed: string; failedDesc: string; goAccount: string; checking: string; checkingDesc: string;
}> = {
  zh: {
    paid: '支付成功', unlocked: '完整报告已解锁',
    unlockedDesc: '付款已确认。$9.99 一次性付款，这张命盘已永久解锁，无订阅、无自动续费。现在可以生成这份详细报告。',
    genNow: '立即生成完整报告', viewLater: '稍后在账户中查看',
    failed: '暂时没能确认付款',
    failedDesc: '如果付款已完成，权益通常会在几分钟内到账。请稍后刷新本页，或到账户页查看；若持续未到账，请联系我们并提供支付邮箱。',
    goAccount: '前往我的账户', checking: '正在确认付款…',
    checkingDesc: '付款正在通过安全校验，通常几秒钟即可完成。请勿关闭本页。',
  },
  en: {
    paid: 'Payment successful', unlocked: 'Full report unlocked',
    unlockedDesc: 'Payment confirmed. Your one-time $9.99 payment has permanently unlocked this chart — no subscription, no auto-renewal. You can generate the detailed reading now.',
    genNow: 'Generate My Full Report', viewLater: 'View my account later',
    failed: 'Could not confirm payment',
    failedDesc: 'If your payment went through, access is usually granted within a few minutes. Please refresh shortly or check your account. If it persists, contact us with your payment email.',
    goAccount: 'Go to my account', checking: 'Confirming your payment…',
    checkingDesc: 'Your payment is being verified securely. This usually takes a few seconds. Please keep this page open.',
  },
  es: {
    paid: 'Pago confirmado', unlocked: 'Informe completo desbloqueado',
    unlockedDesc: 'Pago confirmado. Con un único pago de $9.99, esta carta queda desbloqueada para siempre, sin suscripción ni renovación automática. Ya puedes generar la lectura detallada.',
    genNow: 'Generar mi informe completo ahora', viewLater: 'Ver mi cuenta más tarde',
    failed: 'No se pudo confirmar el pago',
    failedDesc: 'Si el pago se realizó, el acceso suele activarse en pocos minutos. Actualiza la página más tarde o revisa tu cuenta. Si persiste, contáctanos indicando tu correo de pago.',
    goAccount: 'Ir a mi cuenta', checking: 'Confirmando tu pago…',
    checkingDesc: 'Tu pago se está verificando de forma segura; normalmente tarda unos segundos. No cierres esta página.',
  },
  fr: {
    paid: 'Paiement confirmé', unlocked: 'Rapport complet débloqué',
    unlockedDesc: 'Paiement confirmé. Votre achat unique de 9,99 $ débloque ce thème définitivement, sans abonnement ni reconduction. Vous pouvez générer la lecture détaillée dès maintenant.',
    genNow: 'Générer mon rapport complet maintenant', viewLater: 'Voir mon compte plus tard',
    failed: 'Impossible de confirmer le paiement',
    failedDesc: 'Si votre paiement a bien été effectué, l’accès est généralement accordé en quelques minutes. Actualisez la page un peu plus tard ou consultez votre compte. Si le problème persiste, contactez-nous avec votre e-mail de paiement.',
    goAccount: 'Aller sur mon compte', checking: 'Confirmation du paiement…',
    checkingDesc: 'Votre paiement est vérifié de manière sécurisée ; cela prend généralement quelques secondes. Veuillez laisser cette page ouverte.',
  },
  de: {
    paid: 'Zahlung erfolgreich', unlocked: 'Vollbericht freigeschaltet',
    unlockedDesc: 'Zahlung bestätigt. Dein einmaliger Kauf für 9,99 $ schaltet dieses Horoskop dauerhaft frei — kein Abo, keine automatische Verlängerung. Du kannst die ausführliche Deutung jetzt erstellen.',
    genNow: 'Jetzt meinen Vollbericht erstellen', viewLater: 'Später mein Konto ansehen',
    failed: 'Zahlung konnte nicht bestätigt werden',
    failedDesc: 'Wenn deine Zahlung durchgelaufen ist, wird der Zugang in der Regel innerhalb weniger Minuten gewährt. Bitte aktualisiere die Seite später oder prüfe dein Konto. Wenn es weiterhin nicht funktioniert, kontaktiere uns mit deiner Zahlungs-E-Mail.',
    goAccount: 'Zu meinem Konto', checking: 'Zahlung wird bestätigt…',
    checkingDesc: 'Deine Zahlung wird sicher geprüft; das dauert in der Regel nur wenige Sekunden. Bitte lass diese Seite offen.',
  },
  ja: {
    paid: '支払いが成功しました', unlocked: '完全版レポートのロックを解除しました',
    unlockedDesc: 'お支払いを確認しました。$9.99 の買い切りで、この命盤は永続的に解除されます（サブスクなし・自動更新なし）。詳細な解読を今すぐ生成できます。',
    genNow: '今すぐ完全版レポートを生成', viewLater: '後でアカウントで確認',
    failed: '支払いを確認できませんでした',
    failedDesc: 'お支払いが完了している場合、通常数分以内に権限が付与されます。しばらくしてからこのページを更新するか、アカウントをご確認ください。解決しない場合は、支払いに使用したメールアドレスを添えてお問い合わせください。',
    goAccount: 'マイアカウントへ', checking: '支払いを確認しています…',
    checkingDesc: 'お支払いを安全に確認しています。通常数秒で完了します。このページを閉じないでください。',
  },
  ko: {
    paid: '결제 완료', unlocked: '전체 리포트가 잠금 해제되었습니다',
    unlockedDesc: '결제가 확인되었습니다. $9.99 한 번 결제로 이 명반이 영구적으로 잠금 해제됩니다(구독 없음, 자동 갱신 없음). 지금 상세 해석을 생성할 수 있어요.',
    genNow: '지금 전체 리포트 생성', viewLater: '나중에 계정에서 확인',
    failed: '결제를 확인하지 못했습니다',
    failedDesc: '결제가 완료되었다면 보통 몇 분 안에 이용 권한이 부여됩니다. 잠시 후 이 페이지를 새로고침하거나 계정 페이지를 확인해 주세요. 계속 반영되지 않으면 결제에 사용한 이메일과 함께 문의해 주세요.',
    goAccount: '내 계정으로 이동', checking: '결제를 확인하고 있습니다…',
    checkingDesc: '결제가 안전하게 확인되고 있습니다. 보통 몇 초 안에 완료됩니다. 이 페이지를 닫지 말아 주세요.',
  },
};

function PaymentSuccessContent() {
  const { lang } = useLang();
  const s = S[lang];
  const params = useSearchParams();
  const sessionId = params.get('session_id') ?? '';
  const orderId = params.get('order_id') ?? '';
  const paymentId = params.get('payment_id') ?? '';
  const provider = params.get('provider') ?? (sessionId ? 'stripe' : 'paypal');
  // 合盘是独立 SKU：同一页按 product 参数切换解锁文案与下一步按钮。
  const isSynastry = params.get('product') === 'synastry_report';
  const syn = SYNASTRY_UI[lang].success;
  const copy = isSynastry
    ? { ...s, unlocked: syn.unlocked, unlockedDesc: syn.unlockedDesc, genNow: syn.genNow }
    : s;
  // 下单时写入订单的 report_id：支付成功后带回用户自己的报告页，而不是虚构样品页。
  const [reportId, setReportId] = useState<string | null>(null);
  const nextHref = isSynastry
    ? '/synastry/new?paid=1'
    : reportId
      ? `/report/${reportId}?v=4&autofull=1`
      : '/account?v=3';
  const lookup = sessionId || orderId;
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    if (!lookup) return; // 参数尚未就绪时保持“确认中”，不误判失败
    let cancelled = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function tick() {
      attempt += 1;
      try {
        const qs = new URLSearchParams({ provider });
        if (sessionId) qs.set('session_id', sessionId);
        else qs.set('order_id', orderId);
        if (paymentId) qs.set('payment_id', paymentId);
        const res = await fetch(`/api/payment/status?${qs.toString()}`);
        if (res.ok) {
          const data = await res.json();
          // 拿到确定结果就直接更新（即使 effect 已重跑，React 也会安全处理，
          // 避免「接口成功但界面不更新」）。
          // 服务端确认解锁后才上报购买成功；以订单标识写 localStorage 去重，
          // 刷新、后退、重开标签页都不会重复计数。
          if (data.unlocked) {
            if (!cancelled) setReportId(typeof data.reportId === 'string' ? data.reportId : null);
            trackPaidOnce(orderId || sessionId || paymentId || lookup, {
              product: isSynastry ? 'synastry_report' : 'full_report',
              provider,
            });
            setStatus('unlocked');
            return;
          }
          if (data.status === 'refunded' || data.status === 'expired') { setStatus('failed'); return; }
        }
      } catch { /* 网络抖动，继续重试 */ }

      if (cancelled) return;
      if (attempt >= 20) { setStatus('failed'); return; }
      setStatus('processing');
      timer = setTimeout(tick, 1500);
    }

    // 稍等片刻再查，给 Webhook / 服务端核实留出时间
    timer = setTimeout(tick, 600);
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookup]);

  return (
    <div className="mx-auto max-w-xl px-5 pt-28 pb-20 text-center">
      <div className="mx-auto flex justify-center"><LogoMark className="h-12 w-12 text-gold" /></div>

      {status === 'unlocked' ? (
        <>
          <div className="mt-6 flex justify-center"><StatusBadge label={s.paid} tone="completed" /></div>
          <h1 className="mt-5 font-serif text-[30px] font-normal leading-tight text-ink sm:text-[38px]">{copy.unlocked}</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            {copy.unlockedDesc}
          </p>
          <Link href={nextHref} className="btn mt-8 inline-block px-8 py-3.5">
            {!isSynastry && !reportId ? s.goAccount : copy.genNow} →
          </Link>
          <div className="mt-4">
            <Link href="/account?v=3" className="link text-sm">{s.viewLater}</Link>
          </div>
        </>
      ) : status === 'failed' ? (
        <>
          <h1 className="mt-6 font-serif text-[30px] font-normal leading-tight text-ink sm:text-[34px]">{s.failed}</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            {s.failedDesc}
          </p>
          <Link href="/account?v=3" className="btn mt-8 inline-block px-8 py-3.5">{s.goAccount} →</Link>
        </>
      ) : (
        <>
          <h1 className="mt-6 font-serif text-[30px] font-normal leading-tight text-ink sm:text-[34px]">{s.checking}</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft">
            {s.checkingDesc}
          </p>
          <div className="mx-auto mt-8 h-1 w-40 overflow-hidden rounded-full bg-line">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-gold" />
          </div>
        </>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-5 pt-28 pb-20 text-center text-ink-muted">…</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
