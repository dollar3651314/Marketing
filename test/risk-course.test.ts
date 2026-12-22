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
  it('六课全部讲完（1～6 都标已讲）', () => {
    expect(课表.filter((c) => c.讲过).map((c) => c.号)).toEqual([1, 2, 3, 4, 5, 6]);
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
  it('子菜单每课一项；六课现在全讲完了，但「（没讲）」那套标记还在（以后加课还要用）', () => {
    expect(风控课子菜单.length).toBe(课表.length);
    expect(风控课子菜单[0]).toMatchObject({ 路径: '#/risk/1', id: 'rk-1', 讲过: true });
    expect(风控课子菜单[1]).toMatchObject({ 路径: '#/risk/2', id: 'rk-2', 讲过: true });
    expect(风控课子菜单[2]).toMatchObject({ 路径: '#/risk/3', id: 'rk-3', 讲过: true });
    expect(风控课子菜单[3]).toMatchObject({ 路径: '#/risk/4', id: 'rk-4', 讲过: true });
    expect(风控课子菜单[4]).toMatchObject({ 路径: '#/risk/5', id: 'rk-5', 讲过: true });
    expect(风控课子菜单[5]).toMatchObject({ 路径: '#/risk/6', id: 'rk-6', 讲过: true });
    expect(风控课子菜单.every((x) => x.讲过)).toBe(true);
    expect(ADMIN).toContain('id="sub-risk"');
    // 六课都讲完之后这条分支不再被走到，但它必须还在 —— 否则以后加第 7 课，
    // 子菜单会把没讲的课画成讲过的（不假装讲过，底线 3）。
    // 注意：ADMIN 是 admin-page.ts 的**源码文本**，这里查的是那段三元还在不在，
    // 不是查渲染结果；渲染结果由下面这条用真数据证。
    expect(ADMIN).toContain("${c.讲过 ? '' : '（没讲）'}");
    const 画一项 = (c: { 名: string; 讲过: boolean }) => `${c.名}${c.讲过 ? '' : '（没讲）'}`;
    expect(画一项({ 名: '第 7 课 还没讲的', 讲过: false })).toContain('（没讲）');
    expect(风控课子菜单.map(画一项).join()).not.toContain('（没讲）');
    // 单课页右上角那句也一样：讲过 / 还没讲两种都得在
    expect(RISK_JS).toContain("(c['讲过']?'已讲':'还没讲')");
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

describe('8. 第 3 课：保证金与强平（2026-12-19 讲）', () => {
  const 三课 = 课表[2].段;
  const 找 = (k: string) => 三课.find((b) => (b.标题 ?? '').includes(k));

  it('三条线那张表分清了追保线不平仓、强平线才平仓', () => {
    const 表 = 找('三条线')!.表!;
    expect(表.行.length).toBe(3);
    expect(表.行[1][1]).toContain('不平仓');
    expect(表.行[2][1]).toContain('自动平仓');
    const t = (找('三条线')!.文 ?? []).join('');
    expect(t).toContain('**强平**是**事前**动作');
    expect(t).toContain('**负余额保护**是**事后**动作');
    expect(t).toContain('强平失效，负余额保护就是你的全部防线');
  });

  it('缓冲垫给了算式，案例八两张表分别动强平线和杠杆', () => {
    expect((找('设计变量')!.码 ?? []).join('')).toContain('缓冲垫 = 占用保证金 × 强平线百分比');
    const 线 = 找('先动强平线')!.表!;
    expect(线.行.find((r) => r[0].includes('够吸收'))).toEqual(['够吸收多少点滑点', '**50 点**', '**100 点**']);
    const 杠 = 找('再动杠杆')!.表!;
    expect(杠.行.map((r) => r[0])).toEqual(['100 倍', '500 倍', '1,000 倍', '2,000 倍']);
    expect(杠.行[3][3]).toContain('2.5 点');
  });

  it('把「杠杆无上限」钉成公司的风险，而且引的是他自己 12-07 的原话', () => {
    const 钉 = 找('缓冲垫的倒数')!;
    expect(钉.型).toBe('钉');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('离岸牌照，杠杆无上限');
    expect(t).toContain('高杠杆主要是公司在冒险');
  });

  it('强平执行两种砍法摆出来，并说明这是要 Amos 拍板的决定', () => {
    const b = 找('真实的工程决策')!;
    const c = (b.码 ?? []).join('\n');
    expect(c).toContain('一次全平');
    expect(c).toContain('逐单平到达标');
    expect((b.文 ?? []).join('')).toContain('不是研发自己选的实现细节');
  });

  it('案例九把三课串起来：货币腿分解 → 限额表 → 强平排序', () => {
    const 例 = 找('案例九')!;
    expect((例.码 ?? []).join('')).toContain('按「砍掉之后净敞口降得最多」排序');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('货币腿分解');
    expect(t).toContain('限额表');
    expect(t).toContain('强平排序');
    expect(t).toContain('这是推断');
  });

  it('强平链路三件要实测，并把 R-11 开关单独钉成一条', () => {
    const 表 = 找('强平链路是会坏的')!.表!;
    expect(表.行.length).toBe(3);
    expect(JSON.stringify(表.行[2])).toContain('R-11');
    const 钉 = 找('等于没有底')!;
    expect(钉.型).toBe('钉');
    expect((钉.文 ?? []).join('')).toContain('不是算错了，是没人看');
  });

  it('周末那张表分清了哪两条已经有（R-10 / R-14 标证实）、缺的两条只是配置', () => {
    const b = 找('周末和假期')!;
    const 已有 = b.表!.行.filter((r) => r[2].includes('已有'));
    expect(已有.map((r) => r[1]).join()).toMatch(/R-14/);
    expect(已有.map((r) => r[1]).join()).toMatch(/R-10/);
    expect(已有.every((r) => r[2].includes('证实'))).toBe(true);
    expect((b.文 ?? []).join('')).toContain('不用写新功能');
  });

  it('两个新指标给了算式，并说明滑点数据才是缓冲垫的真答案', () => {
    const b = 找('两个新指标')!;
    const c = (b.码 ?? []).join('\n');
    expect(c).toContain('强平成功率 = 成功平掉的强平单 ÷ 触发的强平单');
    expect(c).toContain('强平滑点   = 实际成交价 − 强平线价格');
    expect((b.文 ?? []).join('')).toContain('你自己的历史强平滑点数据才是真答案');
  });

  it('三道考题在，且第 3 题问的是「5 分钟内怎么知道」', () => {
    const 考 = 三课.find((b) => b.型 === '考')!;
    const t = (考.文 ?? []).join('');
    expect(t).toContain('强平线从 50% 提到 100%');
    expect(t).toContain('这题有陷阱');
    expect(t).toContain('5 分钟内知道');
    expect(t).toContain('不要说「加强管理」');
  });

  it('还欠的四样单列，R-11 开关排在「今天就该看一眼」那一条', () => {
    const 待 = 三课.find((b) => b.型 === '待')!;
    const 行 = 待.表!.行;
    expect(行.length).toBe(4);
    expect(JSON.stringify(行[1])).toContain('今天就看一眼');
    expect(JSON.stringify(行)).toContain('未查到');
  });

  it('最后钉一条：政策定了不等于代码是这么写的', () => {
    const 钉 = 找('政策定了')!;
    expect(钉.型).toBe('钉');
    expect((钉.文 ?? []).join('')).toContain('没人核对过政策和代码对不对得上');
  });
});

describe('9. 第 4 课：客户行为风险（2026-12-22 讲）', () => {
  const 四课 = 课表[3].段;
  const 找 = (k: string) => 四课.find((b) => (b.标题 ?? '').includes(k));

  it('开篇把「客户整体是亏的」点破成一个平均数，三类客户分开', () => {
    const c = (找('这一课讲什么')!.码 ?? []).join('\n');
    expect(c).toContain('这是一个「平均数」');
    expect(c).toContain('小赚（运气） → 会还回来');
    expect(c).toContain('稳定赚       → 永远不还');
    expect(c).toContain('他的盈利和行情方向无关');
  });

  it('案例十：99 个客户假设都成立，公司还是亏 7 万；并接回第 1 课那 10 万', () => {
    const 例 = 找('案例十：')!;
    expect(例.型).toBe('例');
    expect((例.码 ?? []).join('')).toContain('公司净                 =  −7 万');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('对 99% 的客户完全正确，然后亏钱');
    expect(t).toContain('可能根本不是行情，是某一个人');
  });

  it('判据写死成「盈利和行情有没有关系」，两个方向的错都点了出来', () => {
    const b = 找('判据不是盈亏')!;
    expect(b.表!.行.length).toBe(2);
    expect(JSON.stringify(b.表!.行[0])).toContain('赶走正常客户');
    expect(JSON.stringify(b.表!.行[1])).toContain('每天稳定失血');
    const 钉 = 找('一个会把钱还回来')!;
    expect(钉.型).toBe('钉');
    expect((钉.码 ?? []).join('')).toContain('长期期望 ≈ −点差');
    expect((钉.文 ?? []).join('')).toContain('盈亏数字看不出这个区别，行为指标能');
  });

  it('四种行为都在，协同那条点明「单户限额看着没超」', () => {
    const 行 = 找('四种要认出来的行为')!.表!.行;
    expect(行.map((r) => r[0])).toEqual(['**延迟套利**', '**毒性流**', '**滥用**', '**协同**']);
    expect(行[3][2]).toContain('单户限额看着没超');
  });

  it('案例十一算出延迟套利的量，并点明强平对他无效', () => {
    const 例 = 找('案例十一')!;
    const c = (例.码 ?? []).join('\n');
    expect(c).toContain('80 毫秒');
    expect(c).toContain('≈ 20 万美元 / 月');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('涨跌都能做');
    expect(t).toContain('第 3 课的强平对他完全无效');
  });

  it('四个识别指标在，第 3 条点明「没有这个数就抓不出来」且标未查', () => {
    const b = 找('识别靠数据')!;
    expect(b.表!.行.length).toBe(4);
    expect(b.表!.行[2][1]).toContain('下单到行情更新的时间差');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('未查');
    expect(t).toContain('延迟套利基本抓不出来');
  });

  it('案例十二：R-06 看不见，但 R-01 看得见 —— 数一样、性质不一样', () => {
    const 例 = 找('案例十二')!;
    expect((例.码 ?? []).join('')).toContain('R-06 不告警（R-06 只看单账号，证实）');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('其实会看见这 10 手');
    expect(t).toContain('但它不知道这是一个人');
    expect(t).toContain('净敞口的数一样，风险的性质不一样');
  });

  it('处置阶梯五档，第 3 档引 R-09、第 5 档只有 Amos 能批', () => {
    const 行 = 找('处置阶梯')!.表!.行;
    expect(行.length).toBe(5);
    expect(行[2][1]).toContain('R-09 下单拦截');
    expect(行[4][2]).toContain('只有 Amos');
  });

  it('钉死「阶梯缺第 4 级」：R-15 不做，所以限速和清退之间没有缓冲', () => {
    const 钉 = 找('缺第 4 级')!;
    expect(钉.型).toBe('钉');
    expect((钉.码 ?? []).join('')).toContain('没有缓冲');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('`R-15 A-Book 对冲`标的是**不做**');
    expect(t).toContain('A/B 混合模型**第二个理由**');
    expect(t).toContain('线索');
  });

  it('红线那条要求处置有据可查，并说明这是自证清白的东西', () => {
    const 钉 = 找('红线')!;
    expect(钉.型).toBe('钉');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('先看第三节那四个指标，不是看盈亏');
    expect(t).toContain('哪条指标、什么数、哪一天、谁批的');
    expect(t).toContain('自证清白');
  });

  it('新指标给了算式和两档判读，并数清四个数现在一个都没有', () => {
    const b = 找('新指标')!;
    const c = (b.码 ?? []).join('\n');
    expect(c).toContain('盈利客户集中度');
    expect(c).toContain('< 20%');
    expect(c).toContain('> 50%');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('netting 率');
    expect(t).toContain('强平成功率');
    expect(t).toContain('现在一个都没有');
  });

  it('三道考题在，第 3 题问的是拿什么自证', () => {
    const t = ((四课.find((b) => b.型 === '考'))!.文 ?? []).join('');
    expect(t).toContain('在回答「要」或「不要」之前');
    expect(t).toContain('为什么这仍然是个必须单独处理的问题');
    expect(t).toContain('你拿什么证明不是');
  });

  it('还欠的五样单列，IB 那条写明不替他猜；末尾钉条款决定第 3、5 级能不能用', () => {
    const 行 = (四课.find((b) => b.型 === '待'))!.表!.行;
    expect(行.length).toBe(5);
    expect(JSON.stringify(行)).toContain('不替他猜（底线 12）');
    expect(JSON.stringify(行[0])).toContain('未查到');
    const 钉 = 找('条款那一项')!;
    expect((钉.文 ?? []).join('')).toContain('就是**违约**');
    expect((钉.文 ?? []).join('')).toContain('唯一一件律师的活');
  });
});

describe('10. 第 5 课：极端情景与压测（2026-12-22 讲）', () => {
  const 五课 = 课表[4].段;
  const 找 = (k: string) => 五课.find((b) => (b.标题 ?? '').includes(k));

  it('开篇把前四课画成压测的四个输入', () => {
    const c = (找('前四课在这里第一次汇总')!.码 ?? []).join('\n');
    for (const x of ['净敞口', '能亏多少 = 自有×k', '强平失效的穿仓缺口', '客户集中度']) expect(c).toContain(x);
    expect(c).toContain('会让公司死的情景');
  });

  it('分清日常风控和压测用的不是同一个波幅', () => {
    const b = 找('不是同一个')!;
    expect(b.表!.行.length).toBe(3);
    expect(JSON.stringify(b.表!.行[1])).toContain('3%');
    expect(JSON.stringify(b.表!.行[1])).toContain('30%');
    expect((b.文 ?? []).join('')).toContain('这两个数混用，是这一课最常见的错');
  });

  it('算式写明第三项是 0，因为 R-15 不做（证实）', () => {
    const b = 找('手算就够')!;
    expect((b.码 ?? []).join('')).toContain('（如果有对冲）对冲端的盈利');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('`R-15 A-Book 对冲`不做（**证实**）');
    expect(t).toContain('不是你管得差，是结构决定的');
  });

  it('案例十三四行结论都超 100%，情景 2 点明 3% 是温和的一天', () => {
    const b = 找('四行结论')!;
    expect(b.表!.表头.length).toBe(4);
    const 行 = b.表!.行;
    expect(行.length).toBe(4);
    expect(行[0][3]).toContain('333%');
    expect(行[1][3]).toContain('225%');
    expect(行[2][3]).toContain('150%');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('前三行全部超 100%');
    expect(t).toContain('3% 是很温和的一天');
  });

  it('钉死限额表和压测用的是两个互相矛盾的数，并给出 A/B/C 三个选项', () => {
    const 钉 = 找('两个互相矛盾的数')!;
    expect(钉.型).toBe('钉');
    expect((钉.码 ?? []).join('')).toContain('12 万 ÷ 3%（最坏一天动多少）= 400 万名义');
    expect((钉.文 ?? []).join('')).toContain('必须拍板的取舍');
    const 行 = 找('三个选项')!.表!.行;
    expect(行.length).toBe(3);
    expect(行[0][2]).toContain('砍到现在的 **1/3**');
    expect(行[2][2]).toContain('这也是一个决定，只是没人承认');
    expect((找('三个选项')!.文 ?? []).join('')).toContain('推断');
  });

  it('案例十四：净敞口 0 也会死，钉死市场风险和流动性风险是两件事', () => {
    const 例 = 找('案例十四')!;
    const c = (例.码 ?? []).join('\n');
    expect(c).toContain('净敞口 = 0 → 市场风险 = 0');
    expect(c).toContain('能动的 20 万  <  要出的 45 万');
    const 钉 = 找('两件事')!;
    expect(钉.型).toBe('钉');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('对冲只解决第一件，而且会加重第二件');
    expect(t).toContain('它不是一笔费用，它是一个风险类别');
  });

  it('反向压测给了两个阈值，并说明它把「我觉得」换成能查的数', () => {
    const 例 = 找('案例十五')!;
    const c = (例.码 ?? []).join('\n');
    expect(c).toContain('EURUSD 跳 25%');
    expect(c).toContain('同向跳 11%');
    expect(c).toContain('几年一遇');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('换成了一个你能去查的数');
    expect(t).toContain('历史会替你回答');
  });

  it('新指标离资不抵债还有多远，并数清五个数一个都没有', () => {
    const b = 找('离资不抵债还有多远')!;
    expect((b.码 ?? []).join('')).toContain('自有资金 ÷ 总净敞口名义价值');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('netting 率');
    expect(t).toContain('盈利客户集中度');
    expect(t).toContain('五个数，全部一行 SQL，现在一个都没有');
  });

  it('钉死压测最常见的死法：算完了什么都没变，并接到第 6 课', () => {
    const 钉 = 找('什么都没变')!;
    expect(钉.型).toBe('钉');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('比不做更糟');
    expect(t).toContain('必须当场对应一个动作和一个期限');
    expect(t).toContain('第 6 课');
  });

  it('三道考题在，第 3 题引出治理', () => {
    const t = ((五课.find((b) => b.型 === '考'))!.文 ?? []).join('');
    expect(t).toContain('这两个数矛盾吗');
    expect(t).toContain('这题有陷阱');
    expect(t).toContain('从制度上堵住');
  });

  it('还欠的五样，自有资金标明第三次用到；末尾钉它是三课共同的瓶颈', () => {
    const 行 = (五课.find((b) => b.型 === '待'))!.表!.行;
    expect(行.length).toBe(5);
    expect(JSON.stringify(行[0])).toContain('第三次用到它');
    expect(JSON.stringify(行[2])).toContain('风险偏好，Amos 定');
    const 钉 = 找('三课共同的瓶颈')!;
    expect((钉.文 ?? []).join('')).toContain('第一步就是这一个数字');
  });
});

describe('11. 第 6 课：治理、值班与升级（2026-12-22 讲）', () => {
  const 六课 = 课表[5].段;
  const 找 = (k: string) => 六课.find((b) => (b.标题 ?? '').includes(k));

  it('开篇把六课连成一条线，并点明前五课的「还欠的」是没人做', () => {
    const c = (找('这一课讲什么')!.码 ?? []).join('\n');
    expect(c).toContain('谁来真的做');
    expect((找('这一课讲什么')!.文 ?? []).join('')).toContain('不是因为难，是因为没有人被指定去做');
  });

  it('权限表四行，紧急闸风控可直接用、R-11 只有 Amos，并点出不对称', () => {
    const b = 找('参数谁能改')!;
    const 行 = b.表!.行;
    expect(行.length).toBe(4);
    expect(行[2][1]).toContain('风控可直接用');
    expect(行[3][1]).toContain('只有 Amos');
    expect((b.文 ?? []).join('')).toContain('拦住风险当场就能做，不用等批准；放松限制必须有人批');
  });

  it('灵魂那一钉：只准收紧不准放松，防的是风控自己成为风险', () => {
    const 钉 = 找('只准收紧')!;
    expect(钉.型).toBe('钉');
    expect((钉.文 ?? []).join('')).toContain('是风控自己成为风险');
  });

  it('案例十七把周五下午那一刻摆出来，并点明限额表会不会变成建议', () => {
    const 例 = 找('案例十七')!;
    const c = (例.码 ?? []).join('\n');
    expect(c).toContain('单户上限是 10 手');
    expect(c).toContain('30% 的点差收入');
    const t = (例.文 ?? []).join('');
    expect(t).toContain('那你的限额表就不是限额表，是建议');
    expect(t).toContain('有没有人能单手推翻它');
    expect(t).toContain('推断');
  });

  it('「谁在看」照实说是没有人，日期分清 12-07 查过的和没重新核实的', () => {
    const t = (找('谁在看')!.文 ?? []).join('');
    expect(t).toContain('2026-12-07');
    expect(t).toContain('**证实**，当时查的');
    expect(t).toContain('**没有重新核实**，标**未查**');
  });

  it('六样欠的东西列成表，全部归到「没人」而不是「不会」', () => {
    const b = 找('同一个病')!;
    expect(b.型).toBe('钉');
    const 行 = b.表!.行;
    expect(行.length).toBe(6);
    expect(行.every((r) => r[2].includes('没人'))).toBe(true);
    expect((b.文 ?? []).join('')).toContain('一个都不是「不会」');
  });

  it('最小值班三件事，并点明发不到人的告警等于没有告警', () => {
    const b = 找('最小可行的值班')!;
    const c = (b.码 ?? []).join('\n');
    expect(c).toContain('每天一次');
    expect(c).toContain('有记录');
    expect(c).toContain('看不完要说');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('`X-09 风控人员收风控通知`');
    expect(t).toContain('它现在发给谁，未确认');
    expect(t).toContain('一个发不到人的告警等于没有告警');
  });

  it('升级四级，L3 是先做后报', () => {
    const 行 = 找('出事怎么升级')!.表!.行;
    expect(行.length).toBe(4);
    expect(行[2][3]).toContain('风控先做后报');
    expect(行[3][1]).toContain('压测里任一情景 > 能亏多少');
  });

  it('案例十六算出值班的差额，并点明值班的价值是趁数字还小', () => {
    const 例 = 找('案例十六')!;
    const c = (例.码 ?? []).join('\n');
    expect(c).toContain('10.8 万');
    expect(c).toContain('7.2 万');
    expect(c).toContain('差额 = 3.6 万');
    expect((例.文 ?? []).join('')).toContain('在数字还小的时候按下去');
  });

  it('点出一人三角这个结构问题，和行业的「风控独立汇报董事会」对照', () => {
    const b = 找('三个角色')!;
    const c = (b.码 ?? []).join('\n');
    expect(c).toContain('风控独立汇报董事会，不归 CEO 管');
    expect(c).toContain('CEO = 风控 = CTO = 你');
    expect((b.文 ?? []).join('')).toContain('组织上的独立性你拿不到');
  });

  it('钉死「权力来自事前写死」，并把第 5 课那一钉的病根说清楚', () => {
    const 钉 = 找('事前写死')!;
    expect(钉.型).toBe('钉');
    expect((钉.码 ?? []).join('')).toContain('哪个数 → 超过多少 → 触发什么动作');
    const t = (钉.文 ?? []).join('');
    expect(t).toContain('不需要正确，只需要照做');
    expect(t).toContain('替代组织独立性的唯一办法');
    expect(t).toContain('结论没有绑定动作');
  });

  it('汇报是三个问题，并给了一份带选项和代价的范例', () => {
    expect((找('三个问题')!.码 ?? []).join('')).toContain('现在最大的一笔赌注是什么');
    const t = (找('一份合格的汇报')!.文 ?? []).join('');
    expect(t).toContain('建议 ②，请你定');
    expect(t).toContain('那不是汇报，那是把决定推回去');
  });

  it('复盘四步，第三步必须三选一；并说明案例目录还不存在', () => {
    const b = 找('事后复盘')!;
    expect((b.码 ?? []).join('')).toContain('没人执行？   → 治理问题，改值班');
    const t = (b.文 ?? []).join('');
    expect(t).toContain('不许写「综合原因」');
    expect(t).toContain('这个目录现在还不存在');
  });

  it('现在就能立的三条都不需要数字', () => {
    const 行 = 找('现在就能立的三条')!.表!.行;
    expect(行.length).toBe(3);
    expect(JSON.stringify(行[0])).toContain('只准收紧，不准自己放松');
    expect(JSON.stringify(行[2])).toContain('等批准的时间就是亏损');
  });

  it('三道毕业题在，第 2 题明确不许答「靠自律」', () => {
    const t = ((六课.find((b) => b.型 === '考'))!.文 ?? []).join('');
    expect(t).toContain('让未来的你在那一刻没有选择');
    expect(t).toContain('不要答「靠自律」');
    expect(t).toContain('这题没有标准答案，我看的是理由');
  });

  it('收尾照实说卡在哪：方法讲完了、真数一个没有、没有人在管', () => {
    const 行 = 找('现在卡在哪里')!.表!.行;
    expect(行.length).toBe(3);
    expect(行[0][1]).toContain('六课都讲完了');
    expect(行[1][1]).toContain('一个都还没有');
    expect(行[2][1]).toContain('**没有**');
    expect((找('现在卡在哪里')!.文 ?? []).join('')).toContain('不需要钱、不需要研发排期、不需要等任何人批');
  });
});
