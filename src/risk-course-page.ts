/* 风控课那一块的页面（工作台一级菜单「风控课」→ #/risk/<课号>）。
 *
 * Amos 2026-12-08：「把风控课的内容整理并沉淀到工作台，按照步骤让我未来更方便翻阅，
 * 包括你教的、我问的、你回答的 等等，越详细越好，越生动越好，案例、答题都要」。
 *
 * **页面一句课程内容都不写**：每个字都来自 src/risk-course.ts（和 pron-page / s2-page 同一个规矩）。
 * 这里只决定「讲 / 例 / 问 / 答 / 考 / 他答 / 批 / 钉 / 待」各画成什么样。
 * 不发任何请求、不调 AI、不读数据库 —— 内容打包时序列化进脚本，一分钱不花。
 */
import { 课程名, 课程说明, 课表, type 课 } from './risk-course';

/** 页面要的那份数据（打包时就定了） */
export const RISK_DATA: 课[] = 课表;
export const RISK_META = { 名: 课程名, 说明: 课程说明 };

/** 子菜单上每一课一项：第 N 课 + 名字；没讲过的标出来 */
export const 风控课子菜单 = 课表.map((c) => ({
  路径: `#/risk/${c.号}`,
  id: `rk-${c.号}`,
  名: `第 ${c.号} 课 ${c.名}`,
  讲过: c.讲过,
}));

export const RISK_CSS = `
/* 风控课：一课一页，段落按类型分色。字号、颜色都走工作台的设计变量 */
.rk{max-width:640px;margin:0 auto;display:flex;flex-direction:column;gap:var(--s3);line-height:1.75;color:var(--ink)}
.rk .rk-lead{margin:0;font-size:var(--fs-aux);color:var(--muted)}
.rk .rk-h{margin:0;font-size:18px;font-weight:700;line-height:1.4}
.rk .rk-one{margin:0;font-size:13px;color:var(--muted)}
/* 一段 */
.rk .rk-b{border-left:3px solid var(--line);padding:10px 0 10px 12px;background:transparent}
.rk .rk-b .rk-t{margin:0 0 6px;font-size:13px;font-weight:700;letter-spacing:.02em}
.rk .rk-b p{margin:0 0 8px;font-size:15px}
.rk .rk-b p:last-child{margin-bottom:0}
/* 各类型的颜色：讲=中性，例=青，问=琥珀，答=青，考=琥珀，他答=灰底，批=紫，钉=绿，待=红 */
.rk .rk-讲{border-left-color:var(--line)}
.rk .rk-讲 .rk-t{color:var(--muted)}
.rk .rk-例{border-left-color:var(--teal)}
.rk .rk-例 .rk-t{color:var(--teal-ink)}
.rk .rk-问{border-left-color:var(--amber)}
.rk .rk-问 .rk-t{color:var(--amber)}
.rk .rk-答{border-left-color:var(--teal)}
.rk .rk-答 .rk-t{color:var(--teal-ink)}
.rk .rk-考{border-left-color:var(--amber);background:var(--amber-soft);border-radius:0 10px 10px 0;padding-right:12px}
.rk .rk-考 .rk-t{color:var(--amber)}
.rk .rk-他答{border-left-color:var(--gray-soft);background:var(--surface-2);border-radius:0 10px 10px 0;padding-right:12px}
.rk .rk-他答 .rk-t{color:var(--muted)}
.rk .rk-批{border-left-color:var(--th)}
.rk .rk-批 .rk-t{color:var(--th)}
.rk .rk-钉{border-left-color:var(--ok);background:var(--ok-soft);border-radius:0 10px 10px 0;padding-right:12px}
.rk .rk-钉 .rk-t{color:var(--ok)}
.rk .rk-待{border-left-color:var(--err);background:var(--err-soft);border-radius:0 10px 10px 0;padding-right:12px}
.rk .rk-待 .rk-t{color:var(--err)}
/* 代码块：算例子、给研发的需求 */
.rk .rk-code{margin:0 0 8px;padding:10px 12px;border-radius:10px;background:var(--surface-2);
  border:1px solid var(--line);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
  font-size:13px;line-height:1.6;white-space:pre-wrap;word-break:break-word;color:var(--ink)}
/* 表 */
.rk .rk-tw{overflow-x:auto;margin:0 0 8px}
.rk .rk-tb{border-collapse:collapse;width:100%;font-size:13px}
.rk .rk-tb th,.rk .rk-tb td{border:1px solid var(--line);padding:7px 9px;text-align:left;vertical-align:top}
.rk .rk-tb th{background:var(--surface-2);font-weight:700;white-space:nowrap}
/* 上一课 / 下一课 */
/* 进度 + 目录（2026-12-08：第一版把 29 段摊在一页，高 16538px，那不叫"按步骤翻阅"） */
.rk .rk-meter{display:flex;align-items:center;gap:var(--s3);font-size:12px;color:var(--muted)}
.rk .rk-bar{flex:1;height:5px;border-radius:3px;background:var(--gray-soft);overflow:hidden;min-width:0}
.rk .rk-bar i{display:block;height:100%;background:var(--teal)}
.rk .rk-toc summary{font-size:13px;color:var(--muted);cursor:pointer}
.rk .rk-toc ol{margin:8px 0 0;padding-left:1.4em;font-size:13px;line-height:1.9}
.rk .rk-toc li{cursor:pointer}
.rk .rk-toc li[aria-current="true"]{font-weight:700;color:var(--teal-ink)}
.rk .rk-link{font:inherit;font-size:12px;background:none;border:0;padding:0;color:var(--muted);
  text-decoration:underline;cursor:pointer;min-height:44px}
/* 出处链接（底线 3：列出打开过的链接）。外站链接，新窗口开 */
.rk .rk-src{margin:8px 0 0;padding:0;list-style:none;font-size:12px;line-height:1.9}
.rk .rk-src li::before{content:'↗ ';color:var(--muted)}
.rk .rk-src a{color:var(--teal-ink);word-break:break-all}
.rk .rk-nav{display:flex;gap:var(--s2);flex-wrap:wrap}
.rk .rk-nav button{flex:1 1 auto;font:inherit;font-size:14px;min-height:44px;padding:10px 14px;
  border-radius:11px;border:1px solid var(--line);background:var(--surface);color:inherit;cursor:pointer}
.rk .rk-nav button:disabled{opacity:.45;cursor:default}
.rk .rk-todo{font-size:12px;color:var(--muted);margin:0}
`;

/** 这一块插进页面的结构（一课一屏；子菜单切课） */
export const RISK_MOD = `<section class="page plat" id="v-risk" hidden>
<section class="card mod" id="rk-body">
<header class="mh"><h2 id="rk-title">风控课</h2><span class="sp"></span><span class="aux" id="rk-aux"></span></header>
<p class="lead"><span class="dot gray"></span><span id="rk-one"></span></p>
<div class="mbody">
<div class="rk" id="rk">
  <div class="rk-meter"><span id="rk-lead"></span><span class="rk-bar"><i id="rk-barf" style="width:0%"></i></span></div>
  <details class="rk-toc" id="rk-toc"><summary id="rk-toc-sum">这一课有哪几段</summary><ol id="rk-toc-list"></ol></details>
  <div id="rk-blocks"></div>
  <div class="rk-nav">
    <button type="button" id="rk-prev">← 上一段</button>
    <button type="button" id="rk-next">下一段 →</button>
  </div>
  <p class="rk-todo"><button type="button" class="rk-link" id="rk-all">整课连着看</button></p>
</div>
</div>
<details class="more"><summary>这门课怎么用</summary><div class="in" id="rk-how"></div></details>
</section>
</section>`;

/**
 * 脚本。和 PRON_JS / S2_JS 一个做法：整段包在 IIFE 里，只往外露 window.riskShow。
 * **内容全部来自打包进来的 RISK_DATA**，页面不发请求、不调 AI、不读库。
 */
export const RISK_JS = `
(function(){try{
var RK = ${JSON.stringify(RISK_DATA)};
var RKM = ${JSON.stringify(RISK_META)};
var rkCur = 1, rkStep = 0, rkAll = false;
function rq(id){return document.getElementById(id);}
function rel(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
/* **粗体是内容自己带的**（内容文件里写 **…**），这里只把它变成 <b>，不加别的标记 */
function rtext(el,s){
  var parts=String(s).split('**');
  for(var i=0;i<parts.length;i++){
    if(!parts[i])continue;
    if(i%2===1)el.appendChild(rel('b',null,parts[i]));
    else el.appendChild(document.createTextNode(parts[i]));
  }
}
function rkCourse(n){for(var i=0;i<RK.length;i++)if(RK[i]['号']===n)return RK[i];return RK[0];}
function rkTable(t){
  var w=rel('div','rk-tw'),tb=rel('table','rk-tb');
  if(t['表头']&&t['表头'].length){
    var tr=rel('tr');
    t['表头'].forEach(function(h){var th=rel('th');rtext(th,h);tr.appendChild(th);});
    tb.appendChild(tr);
  }
  (t['行']||[]).forEach(function(r){
    var tr=rel('tr');
    r.forEach(function(d){var td=rel('td');rtext(td,d);tr.appendChild(td);});
    tb.appendChild(tr);
  });
  w.appendChild(tb);return w;
}
var RK_NAME={'讲':'讲','例':'算给你看','问':'你问的','答':'我答的','考':'考你','他答':'你的答案','批':'批改','钉':'记住这条','待':'还欠的'};
function rkDraw(){
  var c=rkCourse(rkCur);
  var t=rq('rk-title');if(t)t.textContent='第 '+c['号']+' 课 '+c['名'];
  var a=rq('rk-aux');if(a)a.textContent=(c['讲过']?'已讲':'还没讲')+' · 共 '+RK.length+' 课';
  var o=rq('rk-one');if(o)o.textContent=c['一句话'];
  var lead=rq('rk-lead');if(lead)lead.textContent=RKM['名']+'：第 '+c['号']+' / '+RK.length+' 课';
  var 段=c['段']||[], 共=段.length;
  if(rkStep>=共)rkStep=0;
  var lead=rq('rk-lead');
  if(lead)lead.textContent=rkAll?('整课连着看 · 共 '+共+' 段'):('第 '+(rkStep+1)+' / '+共+' 段');
  var bf=rq('rk-barf');if(bf)bf.style.width=(rkAll?100:Math.round((rkStep+1)*100/共))+'%';
  /* 本课目录：每段一行，点一行跳过去 */
  var toc=rq('rk-toc-list');
  if(toc){
    toc.textContent='';
    段.forEach(function(b,i){
      var li=rel('li',null,(RK_NAME[b['型']]||b['型'])+(b['标题']?('　'+b['标题']):''));
      li.setAttribute('aria-current',String(!rkAll&&i===rkStep));
      li.addEventListener('click',function(){rkAll=false;rkStep=i;rkDraw();});
      toc.appendChild(li);
    });
    var sum=rq('rk-toc-sum');if(sum)sum.textContent='这一课有哪几段（'+共+' 段）';
  }
  var box=rq('rk-blocks');if(!box)return;box.textContent='';
  (rkAll?段:段.slice(rkStep,rkStep+1)).forEach(function(b){
    var d=rel('div','rk-b rk-'+b['型']);
    var 名=RK_NAME[b['型']]||b['型'];
    var head=b['标题']?(名+'　'+b['标题']):名;
    var h=rel('p','rk-t');rtext(h,head);d.appendChild(h);
    if(b['码']&&b['码'].length)d.appendChild(rel('pre','rk-code',b['码'].join('\\n')));
    if(b['表'])d.appendChild(rkTable(b['表']));
    (b['文']||[]).forEach(function(line){var p=rel('p');rtext(p,line);d.appendChild(p);});
    /* 出处链接：底线 3 要列出打开过的链接。外站，新窗口开，带 rel 防 opener */
    if(b['链']&&b['链'].length){
      var ul=rel('ul','rk-src');
      b['链'].forEach(function(x){
        var li=rel('li'),a=rel('a',null,x['名']);
        a.href=x['址'];a.target='_blank';a.rel='noopener noreferrer';
        li.appendChild(a);ul.appendChild(li);
      });
      d.appendChild(ul);
    }
    box.appendChild(d);
  });
  var pv=rq('rk-prev'),nx=rq('rk-next'),al=rq('rk-all');
  if(pv){
    pv.textContent=(!rkAll&&rkStep>0)?'← 上一段':'← 上一课';
    pv.disabled=rkAll?(rkCur<=1):(rkStep<=0&&rkCur<=1);
    pv.onclick=function(){
      if(!rkAll&&rkStep>0){rkStep--;rkDraw();return;}
      if(rkCur>1){rkStep=0;window.location.hash='#/risk/'+(rkCur-1);}
    };
  }
  if(nx){
    nx.textContent=(!rkAll&&rkStep<共-1)?'下一段 →':'下一课 →';
    nx.disabled=rkAll?(rkCur>=RK.length):(rkStep>=共-1&&rkCur>=RK.length);
    nx.onclick=function(){
      if(!rkAll&&rkStep<共-1){rkStep++;rkDraw();return;}
      if(rkCur<RK.length){rkStep=0;window.location.hash='#/risk/'+(rkCur+1);}
    };
  }
  if(al){al.textContent=rkAll?'回到一段一步':'整课连着看';al.onclick=function(){rkAll=!rkAll;rkDraw();};}
  var how=rq('rk-how');
  if(how&&!how.dataset.done){
    how.dataset.done='1';
    (RKM['说明']||[]).forEach(function(line){var p=document.createElement('p');rtext(p,line);how.appendChild(p);});
  }
}
window.riskShow=function(n){var k=Number(n),到=(k>=1&&k<=RK.length)?k:1;if(到!==rkCur)rkStep=0;rkCur=到;rkDraw();};
}catch(e){}})();
`;
