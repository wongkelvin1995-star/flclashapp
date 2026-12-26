// 机场推荐数据。字段来自站长提供的资料库（scripts/import-providers.mjs 生成），点评来自 provider-notes.json。
import data from '@/data/providers.json';
import notes from '@/data/provider-notes.json';

export interface Plan {
  name: string;
  data: string;
  dataGB: number;
  monthly: string;
  yearly: string | null;
  limited: boolean;
}

export interface Offer {
  price: string;
  plan: string;
  data: string;
}

export interface Provider {
  rank: number;
  name: string;
  nameEn: string;
  url: string;
  founded: string;
  regions: string;
  protocol: string;
  nodes: string | null;
  rate: string;
  support: string;
  supportHours: string | null;
  plans: Plan[];
  yearlySmall: string[];
  dataPacks: string[];
  devices: string;
  systems: string;
  subscription: string;
  coupon: { code: string; discount: string; applies: string; excludes: string | null; limit: string | null };
  refund: string;
  trial: string;
  payment: string;
  verifiedAt: string;
  slug: string;
  /** 线路的简短写法，用于表格与卡片 */
  lineShort: string;
  /** 资料库中的线路原文 */
  line: string;
  take: string;
  intro: string;
  caution: string;
  /** 常规入门档（不含限时套餐） */
  entry: Plan;
  /** 最低月付：常规周期套餐中月付最低的一档，不含限时套餐，未计优惠码 */
  minMonthly: Offer;
  /** 最低年付：周期套餐年付与年付小包中价格最低的一款，未计优惠码 */
  minYearly: Offer;
  /** 名单中的地区与节点数，如“60 个节点” */
  nodeCount: string;
}

const noteMap = notes as Record<string, { slug: string; line: string; take: string; intro: string; caution: string }>;

export const providersDate: string = data.libraryDate;

export const providers: Provider[] = (data.providers as unknown as Omit<Provider, 'slug' | 'lineShort' | 'take' | 'intro' | 'caution' | 'entry' | 'minMonthly' | 'minYearly' | 'nodeCount'>[]).map((p) => {
  const n = noteMap[p.name];
  if (!n) throw new Error(`provider-notes.json 缺少「${p.name}」的点评`);
  const entry = p.plans.find((x) => !x.limited);
  if (!entry) throw new Error(`${p.name} 没有常规周期套餐`);
  const regular = p.plans.filter((x) => !x.limited);
  const cheapest = (list: Offer[]): Offer => {
    const best = [...list].sort((a, b) => Number(a.price) - Number(b.price))[0];
    if (!best) throw new Error(`${p.name} 没有可用的价格`);
    return best;
  };
  const minMonthly = cheapest(regular.map((x) => ({ price: x.monthly, plan: x.name, data: x.data })));
  const small = p.yearlySmall.map((line) => {
    const m = /^(.+?)：(\d[\d.]* ?(?:GB|TB))\/月，¥([\d.]+)\/年/.exec(line);
    if (!m) throw new Error(`${p.name}：无法识别年付小包「${line}」`);
    return { price: m[3]!, plan: m[1]!, data: m[2]! };
  });
  const minYearly = cheapest([...regular.flatMap((x) => (x.yearly ? [{ price: x.yearly, plan: x.name, data: x.data }] : [])), ...small]);
  const nodeCount = /([\d]+\+? ?个节点)/.exec(p.regions)?.[1]?.replace(/(\d\+?) ?个/, '$1 个') ?? '';
  return { ...p, slug: n.slug, lineShort: n.line, take: n.take, intro: n.intro, caution: n.caution, entry, minMonthly, minYearly, nodeCount };
});

export const PROVIDERS_PATH = '/subscription/providers/';

/** 推广链接统一使用的 rel。 */
export const SPONSORED_REL = 'sponsored nofollow noopener';
