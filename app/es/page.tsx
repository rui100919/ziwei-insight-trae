import {HomeIntro} from '@/components/Explore';
import type { Metadata } from 'next';
import Link from 'next/link';
import { WhatsAppShare } from '@/components/WhatsAppShare';
import { SampleExcerpts } from '@/components/SampleExcerpts';
import { ReportComparison } from '@/components/ReportComparison';
import { TRUST_COPY } from '@/lib/trust-copy';

const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://ziwei-insight.com').replace(/\/$/, '');

export const metadata: Metadata = {
  title: 'Zi Wei Dou Shu en español: tu carta, explicada con claridad',
  description:
    'Carta Zi Wei Dou Shu (astrología de las estrellas púrpura) gratis y calculada por un motor de código abierto. Sin registro, sin teléfono y sin predicciones: solo tu carta y una lectura que se queda dentro de ella.',
  alternates: {
    canonical: '/es',
    languages: { es: '/es', en: '/en', ko: '/ko', 'x-default': '/' },
  },
  openGraph: {
    type: 'website',
    url: '/es',
    siteName: 'Zi Wei Insight',
    locale: 'es_ES',
    title: 'Zi Wei Dou Shu: qué dice tu hora de nacimiento sobre ti',
    description:
      'Tu carta gratis en menos de un minuto, sin registro. Una lectura clara sobre tu trabajo, tu dinero y tus relaciones, sin predicciones.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Zi Wei Dou Shu: qué dice tu hora de nacimiento sobre ti',
    description:
      'Carta gratis en menos de un minuto, sin registro. Una lectura clara sobre tu trabajo, tu dinero y tus relaciones.',
  },
};

const POINTS = [
  {
    idx: '01',
    title: 'Gratis y sin cuenta',
    body: 'Introduce tu fecha, hora y lugar de nacimiento y obtienes la carta al momento. Sin correo, sin teléfono y sin “continuar con Google”.',
  },
  {
    idx: '02',
    title: 'La misma carta, la calcule quien la calcule',
    body: 'Las cartas las calcula un motor de código abierto: los mismos datos de nacimiento producen siempre la misma carta. Nada se dibuja a mano para encajar con una historia.',
  },
  {
    idx: '03',
    title: 'Sin predicciones',
    body: 'La lectura describe tendencias y disyuntivas, no sucesos. No se te dirá qué va a pasarte, y nada de esto es consejo médico, legal ni financiero.',
  },
];

export default function SpanishHome() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Zi Wei Insight',
    url: `${SITE}/es`,
    inLanguage: 'es',
    description:
      'Cartas Zi Wei Dou Shu gratuitas calculadas por un motor de código abierto, con lecturas que se mantienen dentro de la carta.',
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeIntro lang="es">
          <nav className="guide-crumb" aria-label="Ruta de navegación">
            <Link href="/">中文</Link>
            <span aria-hidden="true">/</span>
            <Link href="/en">English</Link>
            <span aria-hidden="true">/</span>
            <span className="current">Español</span>
          </nav>

          <p className="eyebrow">Zi Wei Dou Shu · Astrología de las Estrellas Púrpura</p>
          <h1>Descubre qué dice tu hora de nacimiento sobre tu trabajo, tu dinero y tus relaciones.</h1>
          <div className="guide-meta">
            <span>Menos de un minuto · gratis · sin registro</span>
            <span>Solo tendencias, sin predicciones</span>
          </div>

          <p className="guide-lead">
            Obtén tu carta de Zi Wei Dou Shu gratis en menos de un minuto, sin registro, y lee después qué dice sobre
            cómo trabajas, decides y te recuperas. El Zi Wei Dou Shu es un sistema chino que lee el carácter y el ritmo
            de la vida a partir del momento y el lugar en que naciste: dibuja una carta de doce palacios y coloca
            estrellas dentro de ellos, y la lectura explica qué sugieren esas posiciones.
          </p>
          <p className="guide-lead">
            Este sitio hace una sola cosa: calcula esa carta con exactitud y la explica en lenguaje claro. El cálculo lo
            realiza un motor de código abierto, así que puedes verificarlo. La lectura solo se refiere a las estrellas y
            los palacios que están realmente en tu carta: sin relleno y sin adivinación.
          </p>

          {/* 桌面端保持「标题 → 导语 → CTA」；小屏由 .guide-hero 的 flex order 把这段提到导语之前。 */}
          <div className="guide-screen-cta">
            <Link href="/chart/new?lang=es" className="btn">
              Ver mi carta gratis
              <span className="arw" aria-hidden="true">
                →
              </span>
            </Link>
              <Link href="/daily-fortune?lang=es" className="btn-ghost">BaZi diario →</Link>
            <Link className="btn-ghost" href="/en/read-chart-screenshot">Leer captura (EN)</Link>
            <Link className="basis-full text-sm underline" href="/full-preview?lang=es">
              Ver una lectura de ejemplo
            </Link>
            <p className="basis-full mt-1 text-xs text-[#dfcfae] sm:hidden">{TRUST_COPY.es.comparison.heroPrice}</p>
            <WhatsAppShare path="/es" className="btn-ghost" />
          </div>

          <div className="guide-meta hero-meta-tail">
            <span>Motor de código abierto</span>
            <span>Ciudades de todo el mundo</span>
            <span>Pago único de $9.99, sin suscripción</span>
          </div>
              </HomeIntro>
      <div className="guide">
        <div className="guide-inner">
          <ReportComparison lang="es" showSample={false} />
          <SampleExcerpts lang="es" />

          <section className="guide-section">
            <h2>Cómo funciona</h2>
            <div className="guide-grid">
              {POINTS.map((point) => (
                <div className="guide-card" key={point.idx}>
                  <span className="idx">{point.idx}</span>
                  <span className="body">
                    <span className="nm">{point.title}</span>
                    <span className="tt">{point.body}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="guide-section">
            <h2>Cómo se construye la carta</h2>
            <p className="guide-lead">
              Con tu fecha y hora de nacimiento, el motor convierte la fecha al calendario lunar y ajusta la hora al
              tiempo solar verdadero según la longitud del lugar. Después coloca las estrellas en los doce palacios:
              palacio de la vida y del cuerpo, estrellas principales y secundarias, las cuatro transformaciones y las
              etapas de diez años, todo con las mismas reglas.
            </p>
            <p className="guide-lead">
              El modelo que redacta la lectura no calcula nada: solo pone en frases los hechos que el motor ya fijó. Por
              eso las estrellas y los palacios que ves siempre son los que están de verdad en tu carta.
            </p>
          </section>

          <section className="guide-section">
            <h2>Por qué importa la hora de nacimiento</h2>
            <p className="guide-lead">
              En el Zi Wei Dou Shu la hora de nacimiento determina la posición del palacio de la vida. Con dos horas de
              diferencia, ese palacio y los doce en conjunto giran, así que sin la hora la lectura también cambia.
            </p>
            <p className="guide-lead">
              Por eso, cuando no conoces la hora, no generamos una lectura. En su lugar te mostramos primero lo que ya
              está confirmado por el año y el mes de nacimiento (cumpleaños lunar, pilar del año, transformaciones del
              año y las estrellas que no dependen de la hora) y te dejamos comparar en paralelo las cartas candidatas de
              las doce franjas horarias. Si eliges momentos de cambio que recuerdes de tu vida y los contrastas con las
              etapas de diez años, puedes ir acotando la hora.
            </p>
          </section>

          <section className="guide-section">
            <h2>Preguntas frecuentes</h2>
            <div className="guide-grid is-even">
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">¿Es realmente gratis?</span>
                  <span className="tt">
                    El cálculo de la carta y la lectura básica son gratuitos y no pedimos datos de tarjeta. La lectura
                    completa es un producto aparte.
                  </span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">¿Me dice qué va a pasar?</span>
                  <span className="tt">
                    No. Describe tendencias y disyuntivas; no predice sucesos ni buena o mala fortuna.
                  </span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">¿Y si no sé mi hora de nacimiento?</span>
                  <span className="tt">
                    Te mostramos primero la información que queda confirmada sin la hora y te ayudamos a comparar las
                    cartas candidatas para acercarte a ella.
                  </span>
                </span>
              </div>
              <div className="guide-card">
                <span className="idx">Q</span>
                <span className="body">
                  <span className="nm">¿En qué idiomas está disponible?</span>
                  <span className="tt">
                    En siete idiomas: chino, inglés, español, francés, alemán, japonés y coreano.
                  </span>
                </span>
              </div>
            </div>
          </section>

          <p className="digest-note">
            El Zi Wei Dou Shu se usa aquí con fines de estudio cultural y reflexión personal. Nada de este sitio es una
            predicción, un diagnóstico ni consejo de vida. Servicio para mayores de 18 años.
          </p>
        </div>
      </div>
    </>
  );
}