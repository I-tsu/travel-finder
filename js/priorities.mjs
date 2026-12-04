export const priorities = Object.freeze({room:'ホテル代', food:'食事', sights:'観光・体験', transport:'現地の移動費'});
export const levels = Object.freeze({budget:'なるべく安く', standard:'普通', comfort:'こだわる'});
export function activeLevel(p,key){return Object.hasOwn(levels,p[key]) ? p[key] : p.style}
export function customSummary(p){
  return Object.entries(priorities).filter(([key])=>Object.hasOwn(levels,p[key]))
    .map(([key,label])=>label+'は'+levels[p[key]]).join('、');
}
export function priorityControls(p){
  const rows=Object.entries(priorities).map(([key,label])=>'<label><span>'+label+'</span><select name="'+key+'"><option value="">基本設定に合わせる（'+levels[p.style]+'）</option>'+Object.entries(levels).map(([value,text])=>'<option value="'+value+'"'+(p[key]===value?' selected':'')+'>'+text+'</option>').join('')+'</select></label>').join('');
  return '<details class="priority-panel"'+(customSummary(p)?' open':'')+'><summary>こだわる項目を選ぶ <small>任意</small></summary><p>個別に選んだ項目を優先します。航空券・通信費・その他は基本の予算感を使います。</p><div class="priority-fields">'+rows+'</div></details>';
}
