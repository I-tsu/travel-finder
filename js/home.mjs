import {customSummary} from './priorities.mjs';
import {normalize,estimate} from './cost.mjs';
import {choices,bindChoices} from './itinerary.mjs';
const form=document.querySelector('#trip-form'), extra=document.querySelector('#extra'), advanced=document.querySelector('#advanced');
advanced.onclick=()=>{extra.hidden=!extra.hidden;advanced.setAttribute('aria-expanded',String(!extra.hidden))};
form.addEventListener('invalid',e=>{if(extra.contains(e.target)&&extra.hidden)advanced.click()},true);
const options=(name,entries)=>form.elements[name].replaceChildren(...entries.map(([value,label])=>new Option(label,value)));
try{
const res=await fetch('data/travel.json');if(!res.ok)throw Error();const data=await res.json();
const initial=normalize(Object.fromEntries(new URLSearchParams(location.search)));
options('airport',Object.entries(data.airports));options('region',[['all','すべての地域'],...data.regions.map(x=>[x,x])]);
options('days',Array.from({length:13},(_,i)=>[i+2,(i+1)+'泊'+(i+2)+'日']));options('month',[[0,'指定なし'],...Array.from({length:12},(_,i)=>[i+1,(i+1)+'月'])]);
Object.entries(initial).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v});
const chooser=document.querySelector('#trip-choices');chooser.innerHTML=choices(data,initial);bindChoices(chooser);
if(initial.region!=='all'||initial.people!==1)advanced.click();
function draw(){
const p=normalize(Object.fromEntries(new FormData(form))), url=new URLSearchParams(p);
document.querySelector('#all').href='results.html?'+url;
document.querySelector('#pick-context').textContent=data.airports[p.airport]+'発・'+(p.days-1)+'泊'+p.days+'日・'+p.people+'人・'+data.styles[p.style]+(customSummary(p)?'（'+customSummary(p)+'）':'')+'・'+data.profiles[p.profile]+'での試算（仮データ）';
const preferred=['taipei','seoul','bangkok'];const pool=data.cities.filter(c=>p.region==='all'||p.region===c.region);
pool.sort((a,b)=>(preferred.includes(a.id)?preferred.indexOf(a.id):9)-(preferred.includes(b.id)?preferred.indexOf(b.id):9));
document.querySelector('#picks').replaceChildren(...pool.slice(0,3).map(c=>{const a=document.createElement('a');a.className='pick';a.href='city.html?'+url+'&id='+c.id;a.innerHTML='<span class="art"><img alt="" src="assets/'+c.id+'.svg"><span class="tag">'+icon('pin')+c.country+'</span></span><div class="pick-body"><h3>'+c.name+' <small>'+c.en+'</small></h3><p>'+c.description+'</p><div class="costline"><small>1人あたりの総費用</small><strong>¥'+estimate(data,c,p).perPerson.toLocaleString('ja-JP')+'</strong></div></div>';return a}));
document.querySelector('#budgets').replaceChildren(...[50000,100000,200000].map(b=>{const a=document.createElement('a');a.className='budget-link';a.href='results.html?'+new URLSearchParams({...p,budget:b,within:1});a.innerHTML=icon('wallet')+(b/10000)+'万円以内で探す';return a}));
}
draw();form.addEventListener('input',()=>{if(form.checkValidity())draw()});
}catch(err){document.querySelector('#pick-context').textContent='データを読み込めませんでした。ローカルサーバーで開き、再読み込みしてください。';}
