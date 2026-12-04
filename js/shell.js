const paths={
compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.6 5.4L8 16l2.6-5.4Z"/>',
globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.5" ry="9"/><path d="M3 12h18"/>',
plane:'<path d="m3 12 7 .5 6.5-7c2-2 4 .2 2.6 2l-5.3 7 2 6-2.1.7-3.3-5.4-4.8 3-1.1-1 3.3-4.1-6.1-1Z"/>',
wallet:'<path d="M3 7V5.5L17 3v4M3 7h17v13H3z"/><path d="M20 11h-6v5h6"/><circle cx="16.5" cy="13.5" r=".6"/>',
calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
filter:'<path d="M3 6h9m4 0h5M3 12h3m4 0h11M3 18h11m4 0h3"/><circle cx="14" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="18" r="2"/>',
search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
map:'<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
down:'<path d="m6 9 6 6 6-6"/>'};
window.icon=(name)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||'')+'</svg>';
const brand='<span class="brand-mark">'+icon('compass')+'</span>Travel Finder';
document.getElementById('site-header').innerHTML='<div class="wrap header-row"><a class="brand" href="index.html">'+brand+'</a><nav aria-label="メインナビゲーション"><a href="index.html#search">'+icon('map')+'旅先を探す</a><a href="about.html">'+icon('info')+'このサイトについて</a></nav></div>';
document.getElementById('site-footer').innerHTML='<div class="wrap foot"><a class="brand" href="index.html">'+brand+'</a><small>旅行費用は仮データによる試算です。</small><a href="about.html">計算方法・免責事項</a></div>';
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
