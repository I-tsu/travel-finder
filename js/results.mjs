import {customSummary} from './priorities.mjs';
import { normalize, estimate } from './cost.mjs';

export const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
export const yen = value => '¥' + Math.round(value).toLocaleString('ja-JP');
export const query = new URLSearchParams(location.search);
export const conditions = () => normalize(Object.fromEntries(query));
export function pageUrl(path, params, extra = {}) {
  const search = new URLSearchParams({...params, ...extra});
  return path + '?' + search.toString();
}
export async function travelData() {
  const res = await fetch('./data/travel.json');
  if (!res.ok) throw new Error('Failed to load travel data');
  return res.json();
}
export function breakdown(items) {
  const entries = Object.entries(items), sum = entries.reduce((a,[,v])=>a+v,0);
  return '<div class="tf-bar" aria-hidden="true">'+entries.map(([,v],i)=>'<i data-color="'+i+'" style="flex:'+v+'"></i>').join('')+'</div><dl class="tf-cost-list">'+entries.map(([k,v],i)=>'<div><dt><i data-color="'+i+'"></i>'+esc(k)+'</dt><dd>'+yen(v)+' <small>'+Math.round(v/sum*100)+'%</small></dd></div>').join('')+'</dl>';
}
export function guideHighlights(guide) {
  if (!guide) return '';
  return '<dl class="tf-highlights">'+[['観光名所',guide.sight],['体験',guide.activity],['名物料理',guide.food]].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>';
}
export function chips(data,p) {
  return [data.airports[p.airport]+'発',p.month?p.month+'月':'出発月未定', (p.days-1)+'泊'+p.days+'日',p.people+'名',data.styles[p.style],...(customSummary(p)?[customSummary(p)]:[]),data.profiles[p.profile],'予算 '+yen(p.budget)+' / 人'].map(s=>'<span>'+esc(s)+'</span>').join('');
}
export function diffLabel(d) {
  return d >= 0 ? '予算まで '+yen(d) : '予算を '+yen(-d)+' 超過';
}
export function fail(el) {
  el.innerHTML = '<div class="tf-empty"><h2>データを読み込めませんでした</h2><p>ページを再読み込みしてください。ローカルではHTTPサーバーから開いてください。</p><a href="./index.html">トップへ戻る</a></div>';
}

async function initResults() {
  const data = await travelData(), p = conditions(), selected = new Set(), byId = new Map();
  const $ = id => document.getElementById(id);
  data.cities.forEach(c=>byId.set(c.id, {c,e:estimate(data,c,p)}));
  let region = data.regions.includes(p.region) ? p.region : '';
  let within = query.get('within')==='1', sort = ['asc','desc','name'].includes(query.get('sort')) ? query.get('sort') : 'asc';
  function params(){return {...p,region:region||'all',sort,within:within?'1':'0'};}
  $('selection-summary').innerHTML = '<div class="tf-summary"><div class="tf-chips">'+chips(data,p)+'</div><a id="edit-conditions" class="tf-link" href="./index.html#search">条件を変更する</a></div>';
  $('results-controls').innerHTML = '<div class="tf-tools"><label>地域<select id="region-filter"><option value="">すべての地域</option>'+data.regions.map(r=>'<option value="'+esc(r)+'">'+esc(r)+'</option>').join('')+'</select></label><label>並べ替え<select id="sort-order"><option value="asc">費用が安い順</option><option value="desc">費用が高い順</option><option value="name">都市名順</option></select></label><label class="tf-check"><input type="checkbox" id="budget-only">予算内のみ表示</label></div>';
  $('region-filter').value=region; $('sort-order').value=sort; $('budget-only').checked=within;
  function renderCompare(){
    const rows = [...selected].map(id=>byId.get(id));
    const section = $('comparison');
    $('comparison-jump').hidden = rows.length === 0;
    if(!rows.length){section.replaceChildren();return;}
    const metrics = [['1人あたりの費用',r=>yen(r.e.perPerson)],['全員の旅行総費用',r=>yen(r.e.total)],['1人あたりの予算差額',r=>diffLabel(r.e.difference)],...Object.keys(rows[0].e.items).map(key=>[key+'（全員分）',r=>yen(r.e.items[key])])];
    section.innerHTML='<section class="tf-compare"><div class="tf-line"><h2>選んだ都市を比較 <small>'+rows.length+'都市</small></h2><button type="button" class="tf-link" id="clear-compare">選択を解除</button></div>'+(rows.length===1?'<p>もう1都市選ぶと、項目ごとに横並びで比較できます。</p>':'')+'<div class="tf-scroll" tabindex="0" role="region" aria-label="都市別比較表"><table><caption>同じ旅行条件での費用比較</caption><thead><tr><th scope="col">費用項目</th>'+rows.map(r=>'<th scope="col">'+esc(r.c.name)+'</th>').join('')+'</tr></thead><tbody>'+metrics.map(([k,fn])=>'<tr><th scope="row">'+esc(k)+'</th>'+rows.map(r=>'<td>'+esc(fn(r))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
    $('clear-compare').onclick=()=>{selected.clear();renderList();renderCompare();$('budget-only').focus();};
  }
  function renderList() {
    $('edit-conditions').href=pageUrl('./index.html',params())+'#search';
    const list = [...byId.values()].filter(({c,e})=>(!region || c.region===region)&&(!within||e.difference>=0)).sort((a,b)=>sort==='name'?a.c.name.localeCompare(b.c.name,'ja'):(a.e.total-b.e.total)*(sort==='desc'?-1:1));
    $('results-count').textContent=list.length+' 都市が見つかりました';
    $('results-list').innerHTML = list.length ? list.map(({c,e})=>{
      const url=esc(pageUrl('./city.html',params(),{id:c.id})), id=esc(c.id);
      return '<article class="tf-card"><a href="'+url+'" tabindex="-1" aria-hidden="true" class="tf-art"><img src="./assets/'+id+'.svg" alt="" loading="lazy"><span>'+esc(c.region)+'</span></a><div class="tf-card-body"><p class="tf-country">'+esc(c.country)+' · '+esc(c.en)+'</p><h2><a href="'+url+'">'+esc(c.name)+'</a></h2><p class="tf-blurb">'+esc(c.description)+'</p><div class="tf-price-label">1人あたりの旅行費用</div><strong class="tf-price">'+yen(e.perPerson)+'</strong><span class="tf-diff '+(e.difference<0?'over':'')+'">'+diffLabel(e.difference)+'</span><p class="tf-meta">'+p.people+'名の総費用 '+yen(e.total)+'</p>'+guideHighlights(c.guide)+(c.guide?'<a class="tf-guide-link" href="'+url+'#model-course">' + p.days + '日間のモデルコースを見る</a>':'')+'<details class="tf-details"><summary>費用の内訳（全員分）</summary>'+breakdown(e.items)+'</details><div class="tf-card-actions"><label class="tf-check"><input type="checkbox" data-id="'+id+'" '+(selected.has(c.id)?'checked':'')+' aria-label="'+esc(c.name)+'を比較に追加">比較に追加</label><a class="tf-link" href="'+url+'">都市詳細</a></div></div></article>';
    }).join(''):'<div class="tf-empty"><h2>条件に合う都市はありません</h2><p>地域を広げるか、「予算内のみ表示」を解除してみてください。</p><button type="button" class="tf-link" id="reset-filter">絞り込みを解除する</button></div>';
    if($('reset-filter')) $('reset-filter').onclick=()=>{region='';within=false;$('region-filter').value='';$('budget-only').checked=false;refresh();};
  }
  function refresh(){history.replaceState(null,'',pageUrl('./results.html',params()));renderList();}
  $('results-list').addEventListener('change',e=>{const input=e.target;if(!input.matches('input[data-id]'))return;if(input.checked)selected.add(input.dataset.id);else selected.delete(input.dataset.id);renderCompare();$('results-count').textContent=$('results-count').textContent.split('。')[0]+'。比較中 '+selected.size+'都市';});
  $('region-filter').onchange=e=>{region=e.target.value;refresh();};
  $('sort-order').onchange=e=>{sort=e.target.value;refresh();};
  $('budget-only').onchange=e=>{within=e.target.checked;refresh();};
  renderList();
}
if(document.getElementById('results-view')) initResults().catch(()=>fail(document.getElementById('results-list')));

