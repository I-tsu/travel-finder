/** Split raw text before HTML escaping. Prefer the longest matching name. */
export function routeTokens(text,guide){
  const terms=[...guide.dishes.map(word=>({word,kind:'dish'})),...guide.landmarks.map(word=>({word,kind:'place'}))].filter(t=>t.word).sort((a,b)=>b.word.length-a.word.length);
  const parts=[];let start=0,i=0;
  while(i<text.length){
    const hit=terms.find(t=>text.startsWith(t.word,i));
    if(!hit){i++;continue}
    if(i>start)parts.push({text:text.slice(start,i)});
    parts.push({text:hit.word,kind:hit.kind});i+=hit.word.length;start=i;
  }
  if(start<text.length)parts.push({text:text.slice(start)});
  return parts;
}
