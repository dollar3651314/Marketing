/**
 * 风控课（src/risk-course.ts 内容 + src/risk-course-page.ts 页面）。
 *
 * Amos 2026-12-08：「把风控课的内容整理并沉淀到工作台…包括你教的、我问的、你回答的 等等，
 * 越详细越好，越生动越好，案例、答题都要」。
 *
 * 守三件事：
 *   ① **页面一句课程内容都不写** —— 每个字都来自内容文件（和发音训练、句子训练同一条规矩）。
 *   ② **课堂实录不许被改写** —— Amos 的原话、我出的题、我的批改都在，少一样就红。
 *   ③ **走得到** —— 一级菜单有入口、子菜单每课一项、路由能解析（上一批栽过：上线了但没有链接）。
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { 课表, 课程名, 课程说明, type 段型 } from '../src/risk-course';
import { RISK_CSS, RISK_JS, RISK_MOD, RISK_DATA, 风控课子菜单 } from '../src/risk-course-page';

const 读 = (f: string) => readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');
const ADMIN = 读('admin-page.ts');
const 全部段 = 课表.flatMap((c) => c.段);
const 合法型: 段型[] = ['讲', '例', '问', '答', '考', '他答', '批', '钉', '待'];

describe('1. 课程结构', () => {
  it('6 课，课号 1～6 不重不漏', () => {
    expect(课表.map((c) => c.号)).toEqual([1, 2, 3, 4, 5, 6]);
    for (const c of 课表) expect([c.号, !!c.名 && !!c.一句话]).toEqual([c.号, true]);
  });
  it('第 1、2 课已讲，3～6 标着没讲（不假装讲过）', () => {
    expect(课表.filter((c) => c.讲过).map((c) => c.号)).toEqual([1, 2]);
  });
  it('每一段的型都在九种里', () => {
    for (const b of 全部段) expect([b.型, 合法型.includes(b.型)]).toEqual([b.型, true]);
  });
  it('每一段都有内容（文 / 表 / 码 至少一样，或者只有标题的提问段）', () => {
    for (const b of 全部段) {
      const 有 = !!(b.文?.length || b.表 || b.码?.length || b.标题);
      expect([b.标题 ?? b.型, 有]).toEqual([b.标题 ?? b.型, true]);
    }
  });
  it('表格每一行的列数和表头对得上', () => {
    for (const b of 全部段) if (b.表) for (const r of b.表.行) expect([b.标题, r.length]).toEqual([b.标题, b.表.表头.length]);
  });
});

describe('2. 课堂实录：他问的、他答的、我批的，一样都不能少', () => {
  const 一课 = 课表[0].段;
  const 文本 = JSON.stringify(课表[0]);

  it('第 1 课九种段型里，这六种都出现了（讲 / 例 / 考 / 他答 / 批 / 钉）', () => {
    for (const t of ['讲', '例', '考', '他答', '批', '钉'] as 段型[])
      expect([t, 一课.some((b) => b.型 === t)]).toEqual([t, true]);
  });
  it('**Amos 的原话逐字在**（他答那两段）', () => {
    expect(文本).toContain('目前是公司在出客户赚的 10 万');
    expect(文本).toContain('上游吃单也是可能会产生吃单费用的');
    expect(文本).toContain('如何做可以让系统告诉我这个风险呢');
    expect(文本).toContain('离岸牌照');
    expect(文本).toContain('负余额会强制平仓');
  });
  it('**我出的三道题在**', () => {
    const 考 = 一课.filter((b) => b.型 === '考');
    expect(考.length).toBeGreaterThan(0);
    const t = JSON.stringify(考);
    expect(t).toContain('这 10 万从哪出');
    expect(t).toContain('几条控制手段');
    expect(t).toContain('系统会告诉你吗');
  });
  it('**四个案例都在**（看不见在赌什么 / netting / 三个汇总现形 / 跳空）', () => {
    const 例 = 一课.filter((b) => b.型 === '例').map((b) => b.标题 ?? '').join('|');
    expect(例).toContain('看不见自己在赌什么');
    expect(例).toContain('内部对冲');
    expect(例).toContain('一汇总就现形');
    expect(例).toContain('跳空');
  });
  it('**两处批改在**：「看时机」要变成公式、强平 ≠ 负余额保护', () => {
    const 批 = JSON.stringify(一课.filter((b) => b.型 === '批'));
    expect(批).toContain('当月初自有资金 × k%');
    expect(批).toContain('中途只能下调');
    expect(批).toContain('强平是在跌到 −1 之前砍');
    expect(批).toContain('资金不隔离');
  });
  it('**三条已经拍板了**，而且写明每条定的是什么（2026-12-08）', () => {
    const 定 = 一课.find((b) => (b.标题 ?? '').includes('第 1 课定下来的三条'));
    expect(定, '要有一段把拍板结果列出来').toBeTruthy();
    const 行 = 定!.表!.行;
    expect(行.map((r) => r[0])).toEqual(['**k**', '**跳空穿仓**', '**N**']);
    expect(行[0][1]).toContain('10～15%');
    expect(行[1][1]).toContain('实务不追');          // 他选的是 B
    expect(行[2][1]).toContain('2 个月');
  });
  it('**还欠的东西单独列着**，不混在正文里；没因为拍了板就把未知抹掉（底线 3）', () => {
    const 待 = 一课.filter((b) => b.型 === '待');
    expect(待.length).toBe(2);   // 辖区不清楚 + 还欠的三样
    const t = JSON.stringify(待);
    for (const x of ['公司自有资金', '客户辖区分布', '极端单日波幅']) expect([x, t.includes(x)]).toEqual([x, true]);
    expect(t).toContain('没人查过');
  });
  it('**他说的和我建议的不一样时，停下来问过**（没有替他猜）', () => {
    const 批 = 一课.find((b) => (b.标题 ?? '').includes('他说的和我建议的是反的'));
    expect(批, '要留着当时那次确认的记录').toBeTruthy();
    const t = (批!.文 ?? []).join('');
    expect(t).toContain('不能替他猜');
    expect(t).toContain('他选 B');
  });
  it('三个数的建议都标着**推断**，没有一个冒充行业标准（底线 3）', () => {
    // 直接断言对象，不在 JSON.stringify 的结果里捞 —— 直引号会被转义成 \" 找不到
    const 没标准 = 一课.find((b) => (b.标题 ?? '').includes('没有') && (b.标题 ?? '').includes('行业标准值'));
    expect(没标准, '要有一段开门见山说这三个数没有行业标准值').toBeTruthy();
    const 三条 = 一课.find((b) => b.标题 === '三条一起看');
    expect(三条?.表?.行.map((r) => r[2])).toEqual([
      '**推断**，不是行业标准',
      '**事前是推断，事后有 2015 年的真实证据**',
      '**推断**',
    ]);
    expect((三条?.文 ?? []).join('')).toContain('不会把自己推的数说成「行业标准」');
  });
  it('2015 年瑞郎那段是**证实**，而且带了出处链接（底线 3：列出打开过的链接）', () => {
    const 例 = 一课.filter((b) => b.型 === '例');
    const 瑞郎 = 例.find((b) => (b.标题 ?? '').includes('瑞士央行'));
    expect(瑞郎).toBeTruthy();
    expect(瑞郎!.标题).toContain('证实');
    expect(瑞郎!.链?.length).toBeGreaterThanOrEqual(3);
    for (const x of 瑞郎!.链!) expect([x.名, /^https:\/\//.test(x.址)]).toEqual([x.名, true]);
    const t = JSON.stringify(瑞郎);
    expect(t).toContain('2.25 亿美元');
    expect(t).toContain('Alpari UK');
    expect(t).toContain('Oanda');
  });
  it('ESMA / FCA 强制负余额保护那条也带链接', () => {
    const 带链 = 一课.filter((b) => b.链?.length);
    expect(带链.length).toBeGreaterThanOrEqual(2);
    const t = JSON.stringify(带链);
    expect(t).toContain('esma.europa.eu');
    expect(t).toContain('fca.org.uk');
  });
  it('出处标了「证实 / 线索 / 推断」，不是光下结论（底线 3）', () => {
    for (const w of ['证实', '线索', '推断']) expect([w, 文本.includes(w)]).toEqual([w, true]);
  });
});

describe('3. 页面：一句课程内容都不许自己写', () => {
  const 页 = 读('risk-course-page.ts');

  it('**页面源码里**不出现任何一课的正文句子（RISK_JS 里有，是因为内容打包时被序列化进去了——那是数据，不是页面写的）', () => {
    const 句 = 全部段.flatMap((b) => b.文 ?? []).filter((x) => x.length >= 12);
    expect(句.length).toBeGreaterThan(20);
    for (const x of 句) expect([x.slice(0, 16), 页.includes(x)]).toEqual([x.slice(0, 16), false]);
    // 它是怎么进去的：只有这一处插值，别的地方不许拼课文
    expect(页).toContain('var RK = ${JSON.stringify(RISK_DATA)}');
  });
  it('课程名和课名也不写死在页面里', () => {
    expect(页.replace(/RISK_META|课程名/g, '')).not.toContain(课程名);
    for (const c of 课表) expect([c.名, 页.includes("'" + c.名 + "'")]).toEqual([c.名, false]);
  });
  it('内容是打包进去的（RISK_DATA 就是课表本身）', () => {
    expect(RISK_DATA).toBe(课表);
    expect(RISK_JS).toContain('var RK = ');
  });
  it('**一分钱都不花**：不发请求、不调 AI、不读库', () => {
    expect(RISK_JS).not.toMatch(/fetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|env\.AI|\bDB\b/);
    for (const w of ['@cf/', 'whisper', 'aura', 'gemini']) expect([w, RISK_JS.toLowerCase().includes(w)]).toEqual([w, false]);
  });
  it('出处链接画成列表，外站用 target=_blank + rel 防 opener', () => {
    expect(RISK_JS).toContain("a.target='_blank'");
    expect(RISK_JS).toContain("a.rel='noopener noreferrer'");
    expect(RISK_CSS).toContain('.rk .rk-src');
  });
  it('一个 <input> 都没有（只读的东西）', () => {
    expect(RISK_MOD).not.toMatch(/<input|<textarea|contenteditable/i);
  });
  it('样式只用设计变量，不自己调颜色', () => {
    expect(RISK_CSS).not.toMatch(/#[0-9A-Fa-f]{6}/);
    const 定义 = new Set([...ADMIN.matchAll(/(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
    const 用到 = [...new Set([...RISK_CSS.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]))];
    expect(用到.length).toBeGreaterThan(5);
    expect(用到.filter((v) => !定义.has(v))).toEqual([]);
  });
  it('脚本能解析，而且没有裸反引号 / ${', () => {
    expect(() => new Function(RISK_JS)).not.toThrow();
  });
});

describe('4. 走得到（上一批栽过：上线了但没有链接）', () => {
  it('一级菜单上有「风控课」，地址 #/risk', () => {
    expect(ADMIN).toContain('<a href="#/risk" data-f="risk" id="nav1-risk">风控课</a>');
  });
  it('子菜单每课一项，没讲的标出来', () => {
    expect(风控课子菜单.length).toBe(课表.length);
    expect(风控课子菜单[0]).toMatchObject({ 路径: '#/risk/1', id: 'rk-1', 讲过: true });
    expect(风控课子菜单[1]).toMatchObject({ 路径: '#/risk/2', id: 'rk-2', 讲过: true });
    expect(风控课子菜单[2].讲过).toBe(false);
    expect(ADMIN).toContain('id="sub-risk"');
  });
  it('整页挂上了，而且会跟着 page 显示 / 隐藏', () => {
    expect(RISK_MOD).toContain('id="v-risk"');
    expect(ADMIN).toContain("['work','project','tools','company','funds','risk'].forEach");
  });
  it('路由认得 #/risk/<课号>：前缀表里有 risk → rk-', () => {
    expect(ADMIN).toMatch(/const FIXED=\{[^}]*risk:'rk-'/);
    expect(ADMIN).toMatch(/const PFX=\{[^}]*risk:'rk-'/);
  });
  it('进这一页会画课，而且课号从地址里取', () => {
    expect(ADMIN).toContain("window.riskShow(Number(mod&&mod.replace('rk-',''))||1)");
  });
  it('一级菜单高亮用 data-f（不占 data-p 的数，e2e 按 data-p 数一级菜单）', () => {
    expect(ADMIN).toContain("if(page==='risk')$('nav1-risk').setAttribute('aria-current','page')");
    expect(ADMIN).not.toContain('data-p="risk"');
  });
  it('标题表里有它', () => {
    expect(ADMIN).toMatch(/const TITLES=\{risk:'风控课'/);
  });
});

describe('5. 课程说明：写明这门课怎么用', () => {
  it('说明里写了顺序（我讲 → 例子 → 考 → 你答 → 我批）和体系正文在哪', () => {
    const t = 课程说明.join('');
    expect(t).toContain('我讲');
    expect(t).toContain('我批');
    expect(t).toContain('岗位/风控/做法');
  });
});

describe('6. 第 2 课：限额体系（2026-12-08 讲）', () => {
  const 二课 = 课表[1].段;

  it('四个维度那张表写明了第 4 个他没有', () => {
    const 维 = 二课.find((b) => (b.标题 ?? '').includes('四个维度'));
    expect(维).toBeTruthy();
    const 行 = 维!.表!.行;
    expect(行.length).toBe(4);
    expect(行[3][1]).toContain('方向集中');
    expect(行[3][3]).toContain('都不做');          // R-03/04/05
    for (const i of [0, 1, 2]) expect([i, 行[i][3].startsWith('✅')]).toEqual([i, true]);
  });

  it('**倒推五步**在，而且第 ① 步接的是第 1 课定的 k', () => {
    const 倒 = 二课.find((b) => (b.标题 ?? '').includes('倒过来'));
    expect(倒?.码?.join('\n')).toContain('自有资金 × k%');
    expect(倒?.码?.join('\n')).toContain('① ÷ ②');
    expect((倒!.文 ?? []).join('')).toContain('说不出凭什么');
  });

  it('案例六算到底：从 100 万一路推到单户 288 万', () => {
    const 例 = 二课.find((b) => (b.标题 ?? '').includes('案例六'));
    const 码 = 例!.码!.join('\n');
    for (const x of ['100 万 × 12% = 12 万', '12 万 ÷ 3% = 400 万', '平台总上限 ≈ 1440 万', '1440 万 ÷ 5 = 288 万'])
      expect([x, 码.includes(x)]).toEqual([x, true]);
    // **数字是假的要说出来**，不能让他以为这是他的真数（底线 3）
    expect(例!.标题).toContain('数字是假的');
  });

  it('限额表最后一列是「凭什么是这个数」，而且点明空着就不算限额', () => {
    const 表 = 二课.find((b) => (b.标题 ?? '').includes('最后一列'));
    expect(表!.表!.表头[2]).toContain('凭什么是这个数');
    const t = (表!.文 ?? []).join('');
    expect(t).toContain('就不算限额，算拍脑袋');
    expect(t).toContain('director 填最后一列');
  });

  it('破限三档写死了谁批，红档只有 Amos', () => {
    const 档 = 二课.find((b) => (b.标题 ?? '').includes('三档'));
    const 行 = 档!.表!.行;
    expect(行.length).toBe(3);
    expect(行[2][2]).toContain('只有 Amos');
    const 钉 = 二课.find((b) => b.型 === '钉' && (b.标题 ?? '').includes('谁能批'));
    expect((钉!.文 ?? []).join('')).toContain('规矩防的是你自己');
  });

  it('有考题，有还欠的数（给了自有资金就能填真表）', () => {
    expect(二课.some((b) => b.型 === '考')).toBe(true);
    const 待 = 二课.find((b) => b.型 === '待');
    expect(JSON.stringify(待)).toContain('公司自有资金');
    expect((待!.文 ?? []).join('')).toContain('不是举例的 100 万');
  });
});

describe('7. 第 1 课补充：netting 经济学（Amos 追问 ④，2026-12-16）', () => {
  const 一课 = 课表[0].段;
  const 找 = (k: string) => 一课.find((b) => (b.标题 ?? '').includes(k));

  it('他的原话在，而且是「只赚点差，对吗」那一问', () => {
    const 问 = 找('追问 ④');
    expect(问!.型).toBe('问');
    const t = (问!.文 ?? []).join('');
    expect(t).toContain('只把内部无法对冲的订单抛出去');
    expect(t).toContain('还只是每笔订单的点差');
  });

  it('批改先认他对的那一半，再点出「先做内部对冲」不是一个动作', () => {
    const 批 = 找('对了一大半');
    expect(批!.型).toBe('批');
    expect((批!.文 ?? []).join('')).toContain('确实和公司无关、只剩点差');
    const 钉 = 找('不是你做的');
    expect((钉!.文 ?? []).join('')).toContain('会计上自动抵消');
    expect((钉!.码 ?? []).join('')).toContain('唯一的决定是');
  });

  it('案例七把 10 手 / 6 手拆成「匹配掉的 = 0」和「残差 = 公司的」', () => {
    const 例 = 找('案例七');
    expect(例!.型).toBe('例');
    const c = (例!.码 ?? []).join('\n');
    expect(c).toContain('公司  = −10X + 6X = −4X');
    expect(c).toContain('和公司无关');
    expect((例!.文 ?? []).join('')).toContain('100% 来自那 4 手残差');
  });

  it('点明代价：全抛 = 把 B-book 的超额利润一起抛了', () => {
    const 答 = 找('B-book 的钱全在残差里');
    expect(答!.表!.行.length).toBe(2);
    expect(JSON.stringify(答!.表!.行[1])).toContain('只有点差');
    const 钉 = 一课.find((b) => b.型 === '钉' && (b.文 ?? []).join('').includes('确定的小钱'));
    expect(钉).toBeTruthy();
  });

  it('对冲成本四项里有保证金占用，而且引了他自己说过的吃单费用', () => {
    const 答 = 找('对冲不是免费的');
    const s = JSON.stringify(答);
    expect(s).toContain('保证金占用');
    expect(s).toContain('上游吃单也是可能会产生吃单费用的');
    expect((答!.文 ?? []).join('')).toContain('对冲过的单子是亏钱的');
  });

  it('阈值对冲明确接到第 2 课的限额表上', () => {
    const 答 = 找('阈值对冲');
    expect((答!.码 ?? []).join('')).toContain('只把超出的部分抛出去');
    expect((答!.文 ?? []).join('')).toContain('第 2 课那张限额表，填完就是对冲触发线');
  });

  it('netting 率给了算式、两个极端算例，并标成还欠的数', () => {
    const 答 = 找('netting 率');
    const c = (答!.码 ?? []).join('\n');
    expect(c).toContain('netting 率 = 1 − |净敞口| ÷ 总持仓量');
    expect(c).toContain('75%');
    expect(c).toContain('0%');
    const 钉 = 一课.find((b) => b.型 === '钉' && (b.文 ?? []).join('').includes('是个幻觉'));
    expect(钉).toBeTruthy();
    const 待 = 一课.find((b) => b.型 === '待' && (b.标题 ?? '').includes('还欠的'));
    expect(JSON.stringify(待)).toContain('netting 率');
  });

  it('留了一道考题：netting 率 10% 时阈值对冲还成立吗', () => {
    const 考 = 一课.find((b) => b.型 === '考' && (b.标题 ?? '').includes('第 1 课补充'));
    expect((考!.文 ?? []).join('')).toContain('netting 率是 10%');
  });
});
