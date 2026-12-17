// Public sections: Technical capabilities, Education and Certifications.
// Editorial layouts — hairline rules, a label column and real data — rather
// than a grid of identical glowing cards.
import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import * as I from 'lucide-react';
import { brandFor, brandsIn, BrandMark } from './brands';

type Any = Record<string, any>;
const ease = [0.22, 1, 0.36, 1] as const;

const level = (p: number) => (p >= 90 ? 'expert' : p >= 75 ? 'advanced' : p >= 60 ? 'proficient' : 'familiar');
const clampPct = (v: unknown) => Math.max(0, Math.min(100, Number(v) || 0));
const yearOf = (v: unknown) => { const m = String(v || '').match(/\d{4}/); return m ? Number(m[0]) : NaN; };
const initialsOf = (s: string) => String(s || '').split(/\s+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join('').slice(0, 3);

/* ── Technical capabilities ───────────────────────────────────────── */

function CountUp({ to, run, delay }: { to: number; run: boolean; delay: number }) {
  const [v, setV] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!run) return;
    if (reduce) { setV(to); return; }
    const c = animate(0, to, { duration: 1.5, delay, ease, onUpdate: x => setV(Math.round(x)) });
    return () => c.stop();
  }, [run, to, reduce, delay]);
  return <>{v}</>;
}

function SkillRow({ skill, index }: { skill: Any; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const pct = clampPct(skill.proficiency);
  const brands = brandsIn(skill.name);
  const brand = brands[0] || brandFor(skill.name, skill.category);
  useEffect(() => {
    const el = track.current; if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth)); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The logo rolls like a wheel (28px chip) and settles upright on a whole turn.
  const turns = Math.max(1, Math.round((width * pct / 100) / (Math.PI * 28)));
  const delay = 0.1 + index * 0.14;
  const dur = reduce ? 0 : 1.5;
  return <div ref={ref} className="skill-row">
    <div className="skill-row-head">
      <span className="skill-name">{skill.name}
        {brands.length > 1 && <span className="skill-also">{brands.slice(1).map(b => <span key={b.key} title={b.title}><BrandMark brand={b} size={12} /></span>)}</span>}
      </span>
      <span className="skill-score"><b><CountUp to={pct} run={inView} delay={delay} /></b><small>{level(pct)}</small></span>
    </div>
    <div className="skill-track" ref={track} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${skill.name} proficiency`}>
      <motion.i className="skill-fill" initial={{ scaleX: 0 }} animate={{ scaleX: inView ? pct / 100 : 0 }} transition={{ duration: dur, delay, ease }} />
      <motion.span className="skill-rider" title={brand.title}
        initial={{ left: '0%', rotate: 0 }}
        animate={inView ? { left: `${pct}%`, rotate: reduce ? 0 : turns * 360 } : {}}
        transition={{ duration: dur, delay, ease }}>
        <BrandMark brand={brand} size={15} />
      </motion.span>
    </div>
  </div>;
}

export function SkillsShowcase({ skills }: { skills: Any[] }) {
  const visible = skills.filter(x => x.visible).sort((a, b) => (a.order || 0) - (b.order || 0));
  const groups = Object.entries(visible.reduce((a: Record<string, Any[]>, x) => ((a[x.category || 'Other'] ??= []).push(x), a), {}));
  return <div className="cap-list">
    {groups.map(([cat, items], gi) => <motion.section key={cat} className="cap-group"
      initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease }}>
      <header><span className="cap-index">{String(gi + 1).padStart(2, '0')}</span><h3>{cat}</h3></header>
      <div className="cap-rows">{items.map((x, i) => <SkillRow key={x.id || x.name} skill={x} index={i} />)}</div>
    </motion.section>)}
  </div>;
}

/* ── Education ────────────────────────────────────────────────────── */

export function EducationList({ items }: { items: Any[] }) {
  const now = new Date();
  const nowYear = now.getFullYear() + now.getMonth() / 12;
  return <div className="edu-list">
    {items.map((x, i) => {
      const start = yearOf(x.startDate), end = yearOf(x.endDate);
      const ongoing = /present|current|now/i.test(String(x.endDate)) || end > nowYear;
      const span = start && end && end > start ? end - start : 0;
      const progress = span ? clampPct(((nowYear - start) / span) * 100) : 100;
      const yearNo = span ? Math.min(span, Math.max(1, Math.ceil(nowYear - start))) : 0;
      return <motion.article key={x.id || i} className="edu-row"
        initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, delay: i * 0.08, ease }}>
        <div className="edu-when"><span>{x.startDate}</span><span>{x.endDate}</span></div>
        <div className="edu-main">
          <span className="edu-school"><span className="edu-initials" aria-hidden="true">{initialsOf(x.institution)}</span>{x.institution}</span>
          <h3>{x.degree}</h3>
          {(x.field || x.description) && <p>{x.description || x.field}</p>}
          {x.certificateUrl && <a className="text-link" href={x.certificateUrl} target="_blank" rel="noopener noreferrer">View certificate<I.ArrowUpRight size={14} /></a>}
        </div>
        <div className="edu-status">
          <span className={'state ' + (ongoing ? 'is-live' : 'is-done')}>{ongoing ? (span ? `Year ${yearNo} of ${span}` : 'In progress') : 'Completed'}</span>
          {span > 0 && <div className="edu-track"><motion.i initial={{ scaleX: 0 }} whileInView={{ scaleX: progress / 100 }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.25, ease }} /></div>}
          <small>{ongoing ? `Expected ${x.endDate}` : `Graduated ${x.endDate}`}</small>
        </div>
      </motion.article>;
    })}
  </div>;
}

/* ── Certifications ───────────────────────────────────────────────── */

export function CertificationGrid({ items, asset }: { items: Any[]; asset: (u?: string) => string }) {
  return <div className="cert-ledger" role="list">
    <div className="cert-ledger-head" aria-hidden="true"><span>Credential</span><span>Issued</span><span /></div>
    {items.map((c, i) => {
      const issuer = brandFor(c.name, c.organization);
      const Tag: any = c.credentialUrl ? 'a' : 'div';
      return <motion.div key={c.id || i} role="listitem"
        initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.55, delay: i * 0.08, ease }}>
        <Tag className={'cert-row' + (c.credentialUrl ? ' is-link' : '')} {...(c.credentialUrl ? { href: c.credentialUrl, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `Verify ${c.name} with ${c.organization}` } : {})}>
          <span className="cert-logo">{c.image ? <img src={asset(c.image)} alt="" loading="lazy" /> : <BrandMark brand={issuer} size={20} />}</span>
          <span className="cert-title"><b>{c.name}</b><small>{c.organization}{c.credentialId && <> · <code>{c.credentialId}</code></>}</small></span>
          <span className="cert-issued"><em>Issued</em>{c.issueDate || '—'}</span>
          <span className="cert-go" aria-hidden="true">{c.credentialUrl ? <>Verify<I.ArrowUpRight size={14} /></> : null}</span>
        </Tag>
      </motion.div>;
    })}
  </div>;
}
