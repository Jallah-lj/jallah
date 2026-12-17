// Brand logos for skills, schools and certification issuers.
// Official marks come from simple-icons (CC0) and are matched by keyword, so
// anything typed in the CMS ("React & Next.js", "AWS Certified …") picks up
// its logo automatically. Unknown names fall back to a topical lucide icon.
import * as I from 'lucide-react';
import {
  siTypescript, siJavascript, siReact, siNextdotjs, siNodedotjs, siGo, siPython, siPhp, siLaravel,
  siDjango, siFastapi, siRust, siDotnet, siExpress, siNestjs, siVuedotjs, siAngular, siSvelte,
  siTailwindcss, siHtml5, siCss, siGraphql, siPostgresql, siMysql, siMongodb, siRedis, siSqlite,
  siSupabase, siFirebase, siPrisma, siDocker, siKubernetes, siGit, siGithub, siLinux, siUbuntu,
  siTerraform, siGooglecloud, siCloudflare, siVercel, siNginx, siKalilinux, siWireshark, siCisco,
  siFortinet, siPaloaltonetworks, siOwasp, siBurpsuite, siMetasploit, siHackthebox, siTryhackme,
  siComptia, siIsc2, siElastic, siGrafana, siPrometheus, siAnsible, siJenkins, siGithubactions,
  siFigma, siAndroid, siFlutter, siKotlin, siSwift, siCncf, siLinuxfoundation,
} from 'simple-icons';

type SimpleIcon = { title: string; hex: string; path: string };
export type Brand = { key: string; title: string; color: string; path?: string; Fallback?: I.LucideIcon };

const si = (key: string, icon: SimpleIcon): Brand => ({ key, title: icon.title, color: '#' + icon.hex, path: icon.path });
const lucide = (key: string, title: string, color: string, Fallback: I.LucideIcon): Brand => ({ key, title, color, Fallback });

// Order matters: more specific keywords first.
const REGISTRY: [RegExp, Brand][] = [
  [/next\.?js/i, si('next', siNextdotjs)],
  [/typescript|(?<![.\w])ts\b/i, si('ts', siTypescript)],
  [/javascript|(?<![.\w])js\b/i, si('js', siJavascript)],
  [/react/i, si('react', siReact)],
  [/node/i, si('node', siNodedotjs)],
  [/nest\.?js/i, si('nest', siNestjs)],
  [/express/i, si('express', siExpress)],
  [/\bgo\b|golang/i, si('go', siGo)],
  [/python/i, si('python', siPython)],
  [/laravel/i, si('laravel', siLaravel)],
  [/\bphp\b/i, si('php', siPhp)],
  [/django/i, si('django', siDjango)],
  [/fastapi/i, si('fastapi', siFastapi)],
  [/rust/i, si('rust', siRust)],
  [/\.net|dotnet|c#/i, si('dotnet', siDotnet)],
  [/vue/i, si('vue', siVuedotjs)],
  [/angular/i, si('angular', siAngular)],
  [/svelte/i, si('svelte', siSvelte)],
  [/tailwind/i, si('tailwind', siTailwindcss)],
  [/html/i, si('html', siHtml5)],
  [/\bcss\b/i, si('css', siCss)],
  [/graphql/i, si('graphql', siGraphql)],
  [/postgres/i, si('postgres', siPostgresql)],
  [/mysql/i, si('mysql', siMysql)],
  [/mongo/i, si('mongo', siMongodb)],
  [/redis/i, si('redis', siRedis)],
  [/sqlite/i, si('sqlite', siSqlite)],
  [/supabase/i, si('supabase', siSupabase)],
  [/firebase/i, si('firebase', siFirebase)],
  [/prisma/i, si('prisma', siPrisma)],
  [/kubernetes|\bk8s\b|\bcka\b/i, si('k8s', siKubernetes)],
  [/docker/i, si('docker', siDocker)],
  [/terraform/i, si('terraform', siTerraform)],
  [/ansible/i, si('ansible', siAnsible)],
  [/jenkins/i, si('jenkins', siJenkins)],
  [/github actions|ci\/cd/i, si('gha', siGithubactions)],
  [/github/i, si('github', siGithub)],
  [/\bgit\b/i, si('git', siGit)],
  [/google cloud|\bgcp\b/i, si('gcp', siGooglecloud)],
  [/cloudflare/i, si('cloudflare', siCloudflare)],
  [/vercel/i, si('vercel', siVercel)],
  [/nginx/i, si('nginx', siNginx)],
  [/kali/i, si('kali', siKalilinux)],
  [/ubuntu/i, si('ubuntu', siUbuntu)],
  [/linux foundation/i, si('lf', siLinuxfoundation)],
  [/linux/i, si('linux', siLinux)],
  [/wireshark/i, si('wireshark', siWireshark)],
  [/cisco|ccna|ccnp/i, si('cisco', siCisco)],
  [/fortinet|fortigate/i, si('fortinet', siFortinet)],
  [/palo alto/i, si('paloalto', siPaloaltonetworks)],
  [/owasp/i, si('owasp', siOwasp)],
  [/burp/i, si('burp', siBurpsuite)],
  [/metasploit/i, si('metasploit', siMetasploit)],
  [/hack ?the ?box|\bhtb\b/i, si('htb', siHackthebox)],
  [/try ?hack ?me/i, si('thm', siTryhackme)],
  [/comptia|security\+|network\+|a\+/i, si('comptia', siComptia)],
  [/isc2|\(isc\)|cissp/i, si('isc2', siIsc2)],
  [/elastic/i, si('elastic', siElastic)],
  [/grafana/i, si('grafana', siGrafana)],
  [/prometheus/i, si('prometheus', siPrometheus)],
  [/figma/i, si('figma', siFigma)],
  [/android/i, si('android', siAndroid)],
  [/flutter/i, si('flutter', siFlutter)],
  [/kotlin/i, si('kotlin', siKotlin)],
  [/swift/i, si('swift', siSwift)],
  [/cloud native|\bcncf\b/i, si('cncf', siCncf)],
  // No official AWS/Azure mark in simple-icons — brand-coloured stand-ins.
  [/\baws\b|amazon/i, lucide('aws', 'Amazon Web Services', '#FF9900', I.Cloud)],
  [/azure|microsoft/i, lucide('azure', 'Microsoft Azure', '#0078D4', I.Cloud)],
];

const TOPICS: [RegExp, Brand][] = [
  [/secur|pentest|threat|cyber|soc\b|forensic/i, lucide('security', 'Security', '#22c55e', I.ShieldCheck)],
  [/architect|system design|distributed/i, lucide('arch', 'Architecture', '#a78bfa', I.Network)],
  [/network/i, lucide('network', 'Networking', '#38bdf8', I.Network)],
  [/cloud|devops|infra/i, lucide('cloud', 'Cloud', '#60a5fa', I.Cloud)],
  [/data|database|sql/i, lucide('data', 'Data', '#f59e0b', I.Database)],
  [/front|ui|ux|design/i, lucide('ui', 'Interface', '#f472b6', I.LayoutTemplate)],
  [/back|api|server/i, lucide('api', 'Backend', '#34d399', I.Server)],
  [/mobile/i, lucide('mobile', 'Mobile', '#fb923c', I.Smartphone)],
  [/universit|college|school|institute|academy|bsc|msc|degree|bachelor|master/i, lucide('edu', 'Education', '#a78bfa', I.GraduationCap)],
];

/** Every brand mentioned in the text, in order of appearance ("React & Next.js" → React, Next.js). */
export function brandsIn(text: string): Brand[] {
  const s = String(text || '');
  const hits = REGISTRY.map(([re, b]) => ({ b, i: s.search(re) })).filter(x => x.i >= 0);
  const seen = new Set<string>();
  return hits.sort((a, z) => a.i - z.i).map(x => x.b).filter(b => (seen.has(b.key) ? false : (seen.add(b.key), true)));
}

/** Best single mark for the text: a brand if one is named, else a topical icon. */
export function brandFor(...texts: string[]): Brand {
  for (const t of texts) { const b = brandsIn(t)[0]; if (b) return b; }
  for (const t of texts) { const hit = TOPICS.find(([re]) => re.test(String(t || ''))); if (hit) return hit[1]; }
  return lucide('code', 'Engineering', '#94a3b8', I.Code2);
}

/** Near-black marks (Next.js, OWASP…) would vanish on dark surfaces — render those in the text colour. */
const isDark = (hex: string) => {
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
};
export const brandColor = (b: Brand) => (isDark(b.color) ? 'var(--text)' : b.color);

export function BrandMark({ brand, size = 18, mono = false }: { brand: Brand; size?: number; mono?: boolean }) {
  const color = mono ? 'currentColor' : brandColor(brand);
  if (brand.path) return <svg viewBox="0 0 24 24" width={size} height={size} fill={color} aria-hidden="true"><path d={brand.path} /></svg>;
  const F = brand.Fallback || I.Code2;
  return <F size={size} color={color} aria-hidden="true" strokeWidth={2} />;
}
