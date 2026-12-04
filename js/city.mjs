import {routeTokens} from './route-tokens.mjs';
import { estimate } from './cost.mjs';
import { esc, yen, query, conditions, pageUrl, travelData, breakdown, guideHighlights, chips, diffLabel, fail } from './results.mjs';

import {itinerary,choices,bindChoices} from './itinerary.mjs';
function modelCourse(c,p,data,e){
  const steps=itinerary(c,p).map((line,i)=>'<li><strong>'+(i+1)+'日目</strong><span>'+routeTokens(line,c.guide).map(t=>t.kind?'<span class="route-term">'+esc(t.text)+'</span>':esc(t.text)).join('')+'</span></li>').join('');
  return '<section class="tf-panel tf-course" id="model-course"><p class="tf-eyebrow">TRIP ITINERARY</p><h2>'+esc(c.name)+'の'+(p.days-1)+'泊'+p.days+'日モデルコース</h2><div class="trip-choices" id="course-options">'+choices(data,p)+'</div><p class="course-estimate">このプランの概算 <b>'+yen(e.perPerson)+'</b> / 人</p>'+guideHighlights(c.guide)+'<ol>'+steps+'</ol><p class="tf-note">到着・出発時刻に応じて調整してください。費用は仮単価による概算で、各施設の入場料や送迎の実料金を積み上げたものではありません。</p></section>';
}
async function initCity() {
  const data=await travelData(), p=conditions(), c=data.cities.find(c=>c.id===query.get('id'));
  const root=document.getElementById('city-view'), preserved={...p};
  for(const key of ['within','sort']) if(query.has(key))preserved[key]=query.get(key);
  const back=esc(pageUrl('./results.html',preserved));
  if(!c){document.title='都市が見つかりません | Travel Finder';root.innerHTML='<div class="tf-empty"><h1>都市が見つかりません</h1><p>検索結果から都市を選び直してください。</p><a class="tf-link" href="'+back+'">旅行先一覧へ</a></div>';return;}
  document.title=c.name+'旅行の費用と物価の目安 | Travel Finder';
  document.querySelector('meta[name="description"]').content=c.name+'への旅行費用を航空券・宿泊費・食費など7項目で試算。'+c.description;
  const e=estimate(data,c,p);
  root.innerHTML='<nav class="tf-crumb" aria-label="パンくずリスト"><a href="./index.html">トップ</a><span>/</span><a href="'+back+'">検索結果</a><span>/</span>'+esc(c.name)+'</nav><div class="tf-city-hero"><div><p class="tf-eyebrow">'+esc(c.en.toUpperCase())+'</p><h1>'+esc(c.name)+'</h1><p class="tf-city-loc">'+esc(c.country)+'　/　'+esc(c.region)+'</p><p class="tf-lead">'+esc(c.description)+'</p></div><img src="./assets/'+esc(c.id)+'.svg" alt="'+esc(c.name)+'のイメージイラスト"></div><div class="tf-summary"><div class="tf-chips">'+chips(data,p)+'</div><a class="tf-link" href="'+esc(pageUrl('./index.html',p))+'#search">条件を変更する</a></div><p class="tf-note">掲載金額はすべて仮データによる試算です。実際の販売価格ではありません。</p><div class="tf-city-columns"><section class="tf-panel"><p class="tf-eyebrow">COST BREAKDOWN</p><h2>旅行費用の内訳</h2><div class="tf-price-label">1人あたりの旅行費用</div><strong class="tf-price tf-big">'+yen(e.perPerson)+'</strong><span class="tf-diff '+(e.difference<0?'over':'')+'">'+diffLabel(e.difference)+'</span><p class="tf-meta">'+p.people+'名の旅行総費用 '+yen(e.total)+' ・ '+e.nights+'泊 / '+e.rooms+'室</p><h3>項目別の費用（全員分）</h3>'+breakdown(e.items)+'</section><div><section class="tf-panel"><p class="tf-eyebrow">LOCAL PRICES</p><h2>現地の物価の目安</h2><p class="tf-note">旅行スタイルや時期による調整前の仮単価です。</p><dl class="tf-cost-list">'+[['宿泊費（1室・1泊）',c.rates.room],['食費（1人・1日）',c.rates.food],['交通費（1人・1日）',c.rates.transport],['観光費（1人・1日）',c.rates.sights]].map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+yen(v)+'</dd></div>').join('')+'</dl></section>'+modelCourse(c,p,data,e)+'<section class="tf-panel"><p class="tf-eyebrow">TRAVEL SEASON</p><h2>旅行に適した時期</h2><p>'+esc(c.season)+'</p></section></div></div><div class="tf-end"><a class="tf-link" href="'+back+'">同じ条件でほかの都市を見る</a><a class="tf-link" href="./about.html">計算方法とデータについて</a></div>';
  bindChoices(document.getElementById('course-options'),(key,value)=>{
    location.replace(pageUrl('./city.html',{...preserved,[key]:value,id:c.id})+'#model-course');
  });
  if(location.hash==='#model-course')document.getElementById('model-course')?.scrollIntoView();
}
initCity().catch(()=>fail(document.getElementById('city-view')));
