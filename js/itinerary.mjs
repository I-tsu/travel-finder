import {activeLevel,priorityControls,levels} from './priorities.mjs';
const themes={
  classic:'定番の名所と街の味',scenic:'景色と撮影',culture:'暮らしと文化'
};
const arrival={
  budget:'公共交通で宿へ移動',standard:'市内の宿へ移動',comfort:'送迎を利用してホテルへ'
};
const evenings={
  budget:['市場や食堂で手頃な夕食','帰り道にベーカリーや総菜店で軽食','地元の食料品店で翌朝の買い出し'],
  standard:['街のレストランで郷土料理','カフェで休憩して街歩き','食堂でその日のおすすめを注文'],
  comfort:['予約したレストランでゆっくり夕食','評判の料理店で土地の味を楽しむ','コース料理で旅の夕食を楽しむ']
};
export function itinerary(c,p){
  const outings=c.guide.outings;
  const pool=[p.profile,...Object.keys(themes).filter(k=>k!==p.profile)].flatMap(k=>outings[k]);
  const quick={classic:c.guide.sight,scenic:outings.scenic[0].split(' → ')[0],culture:outings.culture[0].split(' → ')[0]};
  const food=c.guide.dishes[0];
  const short=p.days===2;
  const move=activeLevel(p,'transport'), meal=activeLevel(p,'food');
  const lodging={budget:'手頃な宿にチェックイン',standard:'宿にチェックイン',comfort:'設備や立地を重視したホテルにチェックイン'};
  const visit={budget:'無料で楽しめる周辺の散策を中心に',standard:'各自のペースで見学',comfort:'ガイド付きの見学や有料体験も候補に'};
  const visitNote=p.sights?'（'+visit[p.sights]+'）':'';
  const dinner=p.food?({budget:'食堂で',standard:'地元の店で',comfort:'料理にこだわる店で'})[meal]:'';

  const dayOne=[c.name+'に到着',arrival[move],...(p.room?[lodging[p.room]]:[]),short?quick[p.profile]+'を訪問（到着時刻に応じて）'+visitNote:c.guide.arrivalArea+({classic:'を散策',scenic:'で街並みを撮影',culture:'で地元の店を巡る'})[p.profile],dinner+food+'を味わう'];
  return [dayOne.join(' → '),...pool.slice(0,p.days-2).map((o,i)=>o+visitNote+' → '+evenings[meal][i%3]),['チェックアウト','時間があれば'+c.guide.lastStop+'に立ち寄る',move==='comfort'?'車で空港へ':'出発時刻に合わせて空港へ','帰国'].join(' → ')];
}
export function choices(data,p){
  return [['profile','過ごし方',data.profiles],['style','基本の予算感',data.styles]].map(([key,title,opts])=>
    '<fieldset class="trip-choice"><legend>'+title+' <small>1つ選択</small></legend><div>'+Object.entries(opts).map(([v,label])=>
      '<label><input type="checkbox" name="'+key+'" value="'+v+'"'+(v===p[key]?' checked':'')+'>'+label+'</label>').join('')+'</div></fieldset>').join('')+priorityControls(p);
}
export function bindChoices(root,update=()=>{}){
  root.addEventListener('input',e=>{
    const box=e.target;
    if(box.matches('.priority-fields select')){update(box.name,box.value);return}
    if(!box.matches('.trip-choice input'))return;
    if(box.name==='style')root.querySelectorAll('.priority-fields select').forEach(sel=>sel.options[0].textContent='基本設定に合わせる（'+levels[box.value]+'）');
    root.querySelectorAll('input[name="'+box.name+'"]').forEach(x=>x.checked=x===box);
    update(box.name,box.value);
  });
}
