import s from "./home.module.css";

/**
 * One picture per phase, all drawn from water and light — the same world as
 * the breathing symbols: a calm surface, light in the depth, the way through
 * the sea, ripples spreading outwards. Colours follow the season.
 */
const ART: Record<string, React.ReactNode> = {
  priprava: (
    <>
      <rect className={s.sky} width="250" height="300"/>
      <circle className={s.lit} cx="125" cy="150" r="78" opacity=".18"/>
      <circle className={s.lit} cx="125" cy="150" r="56" opacity=".3"/>
      <circle className={s.lit} cx="125" cy="150" r="36"/>
      <path className={s.wat} d="M0 196q31-9 62 0t63 0 62 0 63 0V300H0z"/>
      <path className={s.dep} opacity=".55" d="M0 248q31-8 62 0t63 0 62 0 63 0V300H0z"/>
      <g className={s.lit}>
      <rect x="85" y="210" width="80" height="4" rx="2" opacity=".8"/>
      <rect x="100" y="224" width="50" height="4" rx="2" opacity=".55"/>
      <rect x="112" y="238" width="26" height="4" rx="2" opacity=".35"/>
      </g>
    </>
  ),
  text: (
    <>
      <rect className={s.sky} width="250" height="300"/>
      <path className={s.wat} d="M0 62q31-9 62 0t63 0 62 0 63 0V300H0z"/>
      <path className={s.dep} opacity=".45" d="M0 150q31-7 62 0t63 0 62 0 63 0V300H0z"/>
      <path className={s.dep} opacity=".75" d="M0 226q31-6 62 0t63 0 62 0 63 0V300H0z"/>
      <path className={s.lit} opacity=".16" d="M98 60h54l46 240H52z"/>
      <path className={s.lit} opacity=".2" d="M112 60h26l22 240H90z"/>
      <circle className={s.lit} cx="125" cy="34" r="17"/>
      <path className={s.lit} d="M125 262c-14-10-32-12-50-8v-30c18-4 36-2 50 8 14-10 32-12 50-8v30c-18-4-36-2-50 8z"/>
      <path d="M125 233v28" stroke="var(--deep)" strokeWidth="2"/>
    </>
  ),
  kazani: (
    <>
      <rect className={s.sky} width="250" height="300"/>
      <circle className={s.lit} cx="125" cy="112" r="62" opacity=".3"/>
      <circle className={s.lit} cx="125" cy="112" r="34"/>
      <path className={s.lit} d="M108 122h34l58 178H50z"/>
      <path className={s.wat} d="M0 20q26 4 50 34t54 66L52 300H0z"/>
      <path className={s.wat} d="M250 20q-26 4-50 34t-54 66l52 180h52z"/>
      <path className={s.dep} opacity=".5" d="M0 110q40 8 78 94L52 300H0z"/>
      <path className={s.dep} opacity=".5" d="M250 110q-40 8-78 94l26 96h52z"/>
      <g className={s.dep}>
      <g>
      <circle cx="112" cy="196" r="6"/>
      <rect x="104" y="204" width="16" height="32" rx="8"/>
      </g>
      <circle cx="140" cy="176" r="4.6"/>
      <rect x="134" y="182" width="12" height="25" rx="6"/>
      <circle cx="122" cy="154" r="3.4"/>
      <rect x="117.500" y="158.500" width="9" height="18" rx="4.500"/>
      <circle cx="146" cy="222" r="7"/>
      <rect x="136.500" y="231" width="19" height="38" rx="9.500"/>
      </g>
    </>
  ),
  prednes: (
    <>
      <rect className={s.wat} width="250" height="300"/>
      <g fill="none" stroke="var(--light)">
      <ellipse cx="125" cy="176" rx="34" ry="14" strokeWidth="5"/>
      <ellipse cx="125" cy="176" rx="68" ry="30" strokeWidth="4" opacity=".75"/>
      <ellipse cx="125" cy="176" rx="108" ry="50" strokeWidth="3.500" opacity=".55"/>
      <ellipse cx="125" cy="176" rx="154" ry="74" strokeWidth="3" opacity=".38"/>
      <ellipse cx="125" cy="176" rx="208" ry="104" strokeWidth="2.500" opacity=".25"/>
      </g>
      <path className={s.lit} d="M125 110c9 16 17 27 17 39a17 17 0 0 1-34 0c0-12 8-23 17-39z"/>
    </>
  ),
};

export default function PhaseArt({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 250 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {ART[slug]}
    </svg>
  );
}
