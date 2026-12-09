(function(){
"use strict";
var C=window.VZ_CONFIG, sb=window.supabase.createClient(C.url,C.anon,{auth:{persistSession:true,autoRefreshToken:true}});
var $app=document.getElementById("app");
var lang=localStorage.getItem("vz_lang")||"ar";
var S={user:null,profile:null,cats:null};
var CATS=[
 ["ready-websites","مواقع جاهزة","Ready websites","🌐"],
 ["html-templates","قوالب HTML","HTML templates","🎨"],
 ["php-scripts","سكربتات PHP","PHP scripts","🐘"],
 ["laravel","لارافل","Laravel","⚙️"],
 ["wordpress","ووردبريس","WordPress","📝"],
 ["blogger","قوالب بلوجر","Blogger themes","📰"],
 ["add-ons","إضافات","Add-ons","🧩"],
 ["other","أخرى","Other","📦"]
];
var CATICONS={
 "ready-websites":'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18"/>',
 "html-templates":'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><path d="M7 6.5h.01"/>',
 "php-scripts":'<path d="m8 8-4 4 4 4M16 8l4 4-4 4"/>',
 "laravel":'<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
 "wordpress":'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M6.5 15.5V9l2.8 4 2.7-4v6.5M15 15.5V9h2.5"/>',
 "blogger":'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 10h10M7 14h6"/>',
 "add-ons":'<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><path d="M17 13.5v7M13.5 17h7"/>',
 "other":'<circle cx="6" cy="6" r="2"/><circle cx="18" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>'
};
function catIcon(id){
 var p=CATICONS[id]||'<circle cx="12" cy="12" r="9"/>';
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+p+'</svg>';
}
var T={
 home:["الرئيسية","Home"],items:["كل المنتجات","All items"],search:["ابحث عن سكربت أو قالب أو موقع…","Search scripts, themes, websites…"],
 login:["دخول","Sign in"],signup:["حساب جديد","Sign up"],logout:["خروج","Sign out"],dash:["لوحة الكاتب","Author dashboard"],admin:["الإدارة","Admin"],
 sell:["ارفع شغلك","Start selling"],preview:["معاينة حية","Live Preview"],view:["التفاصيل","Details"],
 free:["مجاني","Free"],new:["جديد","New"],featured:["مميز","Featured"],sales:["مبيعات","sales"],by:["بواسطة","by"],in:["في","in"],
 req:["اطلب الشراء","Request purchase"],wa:["اشتري عن طريق الإيميل","Buy via email"],download:["تحميل الملف","Download file"],
 details:["التفاصيل","Item details"],support:["الدعم","Support"],features:["المميزات","Features"],
 latest:["أحدث المنتجات","Newest items"],feat:["اختيارات VIZORA","VIZORA picks"],browse:["تصفح الأقسام","Browse categories"],
 all:["الكل","All"],sort:["الترتيب","Sort"],newest:["الأحدث","Newest"],pasc:["السعر: الأقل","Price: low to high"],pdesc:["السعر: الأعلى","Price: high to low"],
 pricef:["السعر","Price"],any:["أي سعر","Any price"],onlyfree:["مجاني فقط","Free only"],paid:["مدفوع","Paid"],
 noitems:["مفيش منتجات بالشكل ده لسه.","No items match yet."],
};
function t(k){var v=T[k]; return v?(lang==="ar"?v[0]:v[1]):k}
function L(ar,en){return lang==="ar"?ar:en}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function toast(m){var e=document.getElementById("toast");e.textContent=m;e.className="show";clearTimeout(toast._t);toast._t=setTimeout(function(){e.className=""},3200)}
function catName(id){var c=CATS.find(function(x){return x[0]===id});return c?(lang==="ar"?c[1]:c[2]):id}
function pick(p,a,b){return lang==="ar"?(p[a]||p[b]||""):(p[b]||p[a]||"")}
function money(p){if(!Number(p.price))return t("free");var cur=p.currency||"USD";var n=Number(p.price).toLocaleString("en");return cur==="EGP"?(lang==="ar"?n+" ج.م":"EGP "+n):cur==="USD"?"$"+n:n+" "+cur}
function stars(r){var f=Math.round(r);return "★★★★★".slice(0,f)+"☆☆☆☆☆".slice(0,5-f)}
function thumbUrl(p){var u=p.thumbnail_url||"";if(!u)return "thumbs/placeholder.svg";if(/^https?:|^data:/.test(u))return u;return u}
function go(h){location.hash=h}
function qs(h){var i=h.indexOf("?");var o={};if(i<0)return o;h.slice(i+1).split("&").forEach(function(kv){var a=kv.split("=");if(a[0])o[decodeURIComponent(a[0])]=decodeURIComponent((a[1]||"").replace(/\+/g," "))});return o}
function setTitle(s){document.title=(s?s+" · ":"")+"VIZORA Market"}

/* ---------- data ---------- */
var PSEL="*, author:profiles!products_author_id_fkey(id,display_name)";
async function loadSession(){
  var r=await sb.auth.getSession();S.user=r.data.session?r.data.session.user:null;S.profile=null;
  if(S.user){var p=await sb.from("profiles").select("*").eq("id",S.user.id).single();S.profile=p.data}
}
function isAdmin(){return S.profile&&S.profile.role==="admin"}

/* ---------- chrome ---------- */
function header(active){
  var nav='<a href="#/items" class="hide-m">'+t("items")+'</a>';
  if(S.user){
    nav+='<a href="#/dashboard">'+t("dash")+'</a>'; if(isAdmin())nav+='<a href="#/admin">'+t("admin")+'</a>';
    nav+='<button class="lnk" data-act="logout">'+t("logout")+'</button>';
  } else nav+='<a href="#/login">'+t("login")+'</a><a class="cta" href="#/signup">'+t("sell")+'</a>';
  nav+='<button class="lnk" data-act="lang">'+(lang==="ar"?"EN":"عربي")+'</button>';
  var sub='<a href="#/items" class="'+(active==="items"?"on":"")+'">'+t("all")+'</a>'+CATS.map(function(c){return '<a href="#/items?cat='+c[0]+'" class="'+(active===c[0]?"on":"")+'">'+(lang==="ar"?c[1]:c[2])+'</a>'}).join("");
  return '<header class="top"><div class="wrap top-in"><a class="brand" href="#/"><span class="mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l8 13 8-13"/></svg></span>VIZORA <small>Market</small></a>'+
  '<form class="top-search" data-form="search"><input name="q" placeholder="'+esc(t("search"))+'"><button aria-label="search">⌕</button></form><nav class="top-nav">'+nav+'</nav></div></header><div class="sub"><div class="wrap sub-in">'+sub+'</div></div>';
}
function footer(){return '<footer class="foot"><div class="wrap"><div><b style="color:#fff">VIZORA Creative Media</b><br>'+L("سوق سكربتات وقوالب ومواقع جاهزة. كل منتج بيتراجع قبل ما يظهر.","A marketplace for scripts, themes and ready-made websites. Every item is reviewed before it goes live.")+'</div><div><a href="https://vizora.surge.sh/">'+L("موقع VIZORA","VIZORA site")+'</a> · <a href="https://volex960.github.io/vizora-templates/">'+L("متجر القوالب","Templates store")+'</a> · <a href="/vizora-market/1-store.html">'+L("حزم PDF — دفع بفودافون كاش","PDF packs — Vodafone Cash")+'</a> · <a href="https://github.com/volex960">GitHub</a> · <span>Creative Fabrica: 81</span></div></div></footer>'}
function render(active,html){$app.innerHTML=header(active)+html+footer();window.scrollTo(0,0)}

/* ---------- cards ---------- */
function card(p){
  var a=p.author&&p.author.display_name||"VIZORA";
  var rate=p.rating_count>0?'<span class="stars">'+stars(p.rating)+'</span> <span class="meta">('+p.rating_count+')</span>':'<span class="meta">'+t("new")+'</span>';
  return '<article class="card"><a class="thumb" href="#/item/'+esc(p.slug||p.id)+'"><img loading="lazy" src="'+esc(thumbUrl(p))+'" alt="'+esc(pick(p,"title_ar","title"))+'">'+(p.featured?'<span class="badge f">'+t("featured")+'</span>':'')+'</a>'+
  '<div class="card-b"><h3><a href="#/item/'+esc(p.slug||p.id)+'">'+esc(pick(p,"title_ar","title"))+'</a></h3><div class="by">'+t("by")+' <a href="#/author/'+esc(p.author_id)+'">'+esc(a)+'</a> '+t("in")+' '+esc(catName(p.category))+'</div>'+
  '<div class="card-f"><div><div class="price">'+esc(money(p))+'</div><div class="meta">'+rate+(p.sales?' · '+p.sales+' '+t("sales"):'')+'</div></div>'+
  '<div class="acts">'+(p.demo_url?'<a class="btn o sm" target="_blank" rel="noopener" href="'+esc(p.demo_url)+'">'+t("preview")+'</a>':'')+'<a class="btn sm" href="#/item/'+esc(p.slug||p.id)+'">'+t("view")+'</a></div></div></div></article>';
}
async function fetchApproved(opt){
  opt=opt||{};var q=sb.from("products").select(PSEL).eq("status","approved");
  if(opt.cat)q=q.eq("category",opt.cat);
  if(opt.q){var s=opt.q.replace(/[%,()]/g," ");q=q.or("title.ilike.%"+s+"%,title_ar.ilike.%"+s+"%,summary.ilike.%"+s+"%,summary_ar.ilike.%"+s+"%")}
  if(opt.price==="free")q=q.eq("price",0);if(opt.price==="paid")q=q.gt("price",0);
  if(opt.featured)q=q.eq("featured",true);
  if(opt.sort==="pasc")q=q.order("price",{ascending:true});else if(opt.sort==="pdesc")q=q.order("price",{ascending:false});else q=q.order("created_at",{ascending:false});
  if(opt.limit)q=q.limit(opt.limit);
  var r=await q;if(r.error)console.error(r.error);return r.data||[];
}

/* ---------- views ---------- */
async function viewHome(){
  render("", '<div class="loading">…</div>');
  var all=await fetchApproved({limit:60}), feat=all.filter(function(p){return p.featured}).slice(0,6), latest=all.slice(0,8);
  var counts={};all.forEach(function(p){counts[p.category]=(counts[p.category]||0)+1});
  var imgs=(feat.length?feat:all).slice(0,3).map(function(p){return '<img src="'+esc(thumbUrl(p))+'" alt="">'}).join("");
  render("",'<section class="hero"><div class="wrap hero-in"><div><h1>'+L("سكربتات وقوالب ومواقع جاهزة، بديمو شغال.","Scripts, themes and ready-made websites, with a live demo.")+'</h1><p>'+L("اشتري من VIZORA أو من كتاب تانيين، أو ارفع شغلك وبيعه. كل منتج بيتراجع قبل ما يظهر.","Buy from VIZORA or other authors, or upload your own work and sell it. Every item is reviewed before it goes live.")+'</p>'+
  '<form class="hero-search" data-form="search"><input name="q" placeholder="'+esc(t("search"))+'"><button>'+L("بحث","Search")+'</button></form>'+
  '<div class="hero-tags">'+CATS.slice(0,5).map(function(c){return '<a href="#/items?cat='+c[0]+'">'+(lang==="ar"?c[1]:c[2])+'</a>'}).join("")+'</div>'+
  '<div class="stats"><div><b>'+all.length+'</b>'+L("منتج","items")+'</div><div><b>'+Object.keys(counts).length+'</b>'+L("قسم","categories")+'</div><div><b>0</b>'+L("اشتراكات","subscriptions")+'</div></div></div><div class="hero-cards">'+imgs+'</div></div></section>'+
  '<section class="sec"><div class="wrap"><div class="sec-head"><div><h2>'+t("browse")+'</h2></div></div><div class="cats">'+CATS.slice(0,8).map(function(c){return '<a class="cat" href="#/items?cat='+c[0]+'"><i>'+catIcon(c[0])+'</i><div><b>'+(lang==="ar"?c[1]:c[2])+'</b><span>'+(counts[c[0]]||0)+' '+L("منتج","items")+'</span></div></a>'}).join("")+'</div></div></section>'+
  (feat.length?'<section class="sec"><div class="wrap"><div class="sec-head"><h2>'+t("feat")+'</h2><a href="#/items">'+t("items")+' ›</a></div><div class="grid">'+feat.map(card).join("")+'</div></div></section>':'')+
  '<section class="sec"><div class="wrap"><div class="sec-head"><h2>'+t("latest")+'</h2><a href="#/items">'+t("items")+' ›</a></div><div class="grid">'+latest.map(card).join("")+'</div></div></section>'+
  '<section class="sec"><div class="wrap"><div class="panel" style="display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><h2 style="margin:0 0 4px">'+L("عندك سكربت أو قالب؟","Got a script or a template?")+'</h2><div class="sub-t" style="margin:0">'+L("اعمل حساب، ارفع الملفات والصورة، وفريق VIZORA بيراجع وينشر.","Create an account, upload your files and a preview image, and the VIZORA team reviews and publishes it.")+'</div></div><a class="btn" href="#/'+(S.user?"dashboard/new":"signup")+'">'+t("sell")+'</a></div></div></section>');
  setTitle("");
}
async function viewItems(h){
  var o=qs(h);render(o.cat||"items",'<div class="loading">…</div>');
  var list=await fetchApproved({cat:o.cat,q:o.q,price:o.price,sort:o.sort});
  function href(ch){var n=Object.assign({},o,ch),p=[];for(var k in n)if(n[k])p.push(k+"="+encodeURIComponent(n[k]));return "#/items"+(p.length?"?"+p.join("&"):"")}
  var title=o.q?L("نتائج: ","Results: ")+o.q:(o.cat?catName(o.cat):t("items"));
  render(o.cat||"items",'<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">'+t("home")+'</a> › '+esc(title)+'</div><h1>'+esc(title)+'</h1><div class="meta">'+list.length+' '+L("منتج","items")+'</div></div></div>'+
  '<div class="wrap layout"><aside class="side"><section><h4>'+L("الأقسام","Categories")+'</h4><a class="f '+(!o.cat?"on":"")+'" href="'+href({cat:""})+'">'+t("all")+'</a>'+CATS.map(function(c){return '<a class="f '+(o.cat===c[0]?"on":"")+'" href="'+href({cat:c[0]})+'">'+(lang==="ar"?c[1]:c[2])+'</a>'}).join("")+'</section>'+
  '<section><h4>'+t("pricef")+'</h4><a class="f '+(!o.price?"on":"")+'" href="'+href({price:""})+'">'+t("any")+'</a><a class="f '+(o.price==="free"?"on":"")+'" href="'+href({price:"free"})+'">'+t("onlyfree")+'</a><a class="f '+(o.price==="paid"?"on":"")+'" href="'+href({price:"paid"})+'">'+t("paid")+'</a></section></aside>'+
  '<div><div class="bar"><form data-form="search2" style="flex:1;min-width:200px"><input class="in" name="q" value="'+esc(o.q||"")+'" placeholder="'+esc(t("search"))+'"></form><select class="in" style="width:auto" data-sort><option value="">'+t("newest")+'</option><option value="pasc" '+(o.sort==="pasc"?"selected":"")+'>'+t("pasc")+'</option><option value="pdesc" '+(o.sort==="pdesc"?"selected":"")+'>'+t("pdesc")+'</option></select></div>'+
  (list.length?'<div class="grid">'+list.map(card).join("")+'</div>':'<div class="empty">'+t("noitems")+'</div>')+'</div></div>');
  var sel=document.querySelector("[data-sort]");if(sel)sel.onchange=function(){go(href({sort:sel.value}))};
  var f2=document.querySelector('[data-form=search2]');if(f2)f2.onsubmit=function(e){e.preventDefault();go(href({q:f2.q.value}))};
  setTitle(title);
}
async function viewItem(slug){
  render("",'<div class="loading">…</div>');
  var isId=/^[0-9a-f-]{36}$/.test(slug);
  var r=await sb.from("products").select(PSEL).eq(isId?"id":"slug",slug).maybeSingle();var p=r.data;
  if(!p){render("",'<div class="wrap"><div class="empty" style="margin:40px 0">'+L("المنتج ده مش موجود أو لسه بيتراجع.","Item not found, or still under review.")+'</div></div>');return}
  var a=p.author&&p.author.display_name||"VIZORA",feats=(lang==="ar"&&p.features_ar&&p.features_ar.length?p.features_ar:p.features)||[];
  var desc=pick(p,"description_ar","description");
  var isVz=p.author&&p.author.display_name==="VIZORA";
  var waText=L("مرحبًا VIZORA، عايز أشتري «"+(p.title_ar||p.title)+"» ("+money(p)+"). ممكن تفاصيل الدفع؟","Hi VIZORA, I'd like to buy \""+p.title+"\" ("+money(p)+"). What are the payment details?");
  var notice=p.status!=="approved"?'<div class="note">'+L("المنتج ده "+p.status+" ومش ظاهر للناس.","This item is "+p.status+" and not public.")+(p.admin_note?" "+esc(p.admin_note):"")+'</div>':"";
  render("",'<div class="item-h"><div class="wrap"><div class="crumbs"><a href="#/">'+t("home")+'</a> › <a href="#/items">'+t("items")+'</a> › <a href="#/items?cat='+esc(p.category)+'">'+esc(catName(p.category))+'</a></div><h1>'+esc(pick(p,"title_ar","title"))+'</h1><div class="by">'+t("by")+' <a href="#/author/'+esc(p.author_id)+'">'+esc(a)+'</a>'+(p.sales?' · <b>'+p.sales+'</b> '+t("sales"):'')+(p.rating_count?' · <span class="stars">'+stars(p.rating)+'</span> '+Number(p.rating).toFixed(1):'')+'</div>'+
  '<div class="tabs"><button class="on" data-tab="d">'+t("details")+'</button><button data-tab="s">'+t("support")+'</button></div></div></div>'+
  '<div class="wrap item-g"><div>'+notice+'<div class="panel prev"><img src="'+esc(thumbUrl(p))+'" alt="">'+'<div class="row">'+(p.demo_url?'<a class="btn" target="_blank" rel="noopener" href="'+esc(p.demo_url)+'">'+t("preview")+' ↗</a>':'')+(p.repo_url?'<a class="btn g" target="_blank" rel="noopener" href="'+esc(p.repo_url)+'">GitHub</a>':'')+'</div></div>'+
  '<div class="panel desc" id="tab-d"><p style="margin-top:0;font-size:16px">'+esc(pick(p,"summary_ar","summary"))+'</p>'+(feats.length?'<h3>'+t("features")+'</h3><ul>'+feats.map(function(f){return '<li>'+esc(f)+'</li>'}).join("")+'</ul>':'')+(desc?'<h3>'+L("الوصف","Description")+'</h3><div>'+esc(desc).replace(/\n/g,"<br>")+'</div>':'')+'</div>'+
  '<div class="panel desc" id="tab-s" style="display:none"><p>'+L("للدعم أو أي استفسار عن المنتج راسل الكاتب من خلال VIZORA على واتساب.","For support or questions about this item, email us.")+'</p><a class="btn" target="_blank" rel="noopener" href="mailto:volex131@gmail.com?subject='+encodeURIComponent(L("عندي سؤال عن «"+(p.title_ar||p.title)+"»","I have a question about \""+p.title+"\""))+'">Email</a></div></div>'+
  '<aside><div class="panel buy"><div class="lic"><b>'+L("رخصة عادية","Regular license")+'</b><span class="price">'+esc(money(p))+'</span></div><ul>'+(/gumroad\.com/.test(p.buy_url||"")?'<li>'+L("تحميل فوري PDF بعد الشراء","Instant PDF download after purchase")+'</li><li>'+L("نسخة عربية وإنجليزية","Arabic and English")+'</li><li>'+L("شراء آمن على Gumroad","Secure checkout on Gumroad")+'</li>':'<li>'+L("اتراجع من فريق VIZORA","Reviewed by the VIZORA team")+'</li><li>'+L("ملفات المشروع + دليل تركيب","Project files + install guide")+'</li><li>'+L("ديمو شغال قبل الشراء","Working demo before you buy")+'</li>')+'</ul>'+
  '<div id="buybox"></div>'+
  '<div class="attrs"><div><span>'+L("القسم","Category")+'</span><b>'+esc(catName(p.category))+'</b></div><div><span>'+L("الإصدار","Version")+'</span><b>'+esc(p.version||"1.0")+'</b></div><div><span>'+L("آخر تحديث","Last update")+'</span><b>'+new Date(p.updated_at||p.created_at).toLocaleDateString(lang==="ar"?"ar-EG":"en-GB")+'</b></div></div>'+
  (p.tags&&p.tags.length?'<div style="margin-top:12px">'+p.tags.map(function(x){return '<span class="tag">'+esc(x)+'</span>'}).join("")+'</div>':'')+'</div>'+
  '<div class="panel author" style="margin-top:14px"><div class="av">'+esc(a.charAt(0).toUpperCase())+'</div><div><b>'+esc(a)+'</b><br><a href="#/author/'+esc(p.author_id)+'">'+L("كل منتجاته","All items")+' ›</a></div></div></aside></div>');
  document.querySelectorAll("[data-tab]").forEach(function(b){b.onclick=function(){document.querySelectorAll("[data-tab]").forEach(function(x){x.className=x===b?"on":""});document.getElementById("tab-d").style.display=b.dataset.tab==="d"?"":"none";document.getElementById("tab-s").style.display=b.dataset.tab==="s"?"":"none"}});
  var bb=document.getElementById("buybox"),h="";
  var free=!Number(p.price), mine=S.user&&S.user.id===p.author_id;
  if(p.status==="approved"){
    if(free&&p.file_path)h+='<button class="btn lg" data-dl="'+esc(p.file_path)+'">'+t("download")+'</button>';
    else if(p.buy_url){h+='<a class="btn lg" target="_blank" rel="noopener" href="'+esc(p.buy_url)+'">'+L("اشترِ الآن","Buy now")+' ↗</a>'}
    else{h+='<button class="btn lg" data-order>'+t("req")+'</button>';if(isVz)h+='<a class="btn o lg" style="margin-top:8px" target="_blank" rel="noopener" href="mailto:volex131@gmail.com?subject='+encodeURIComponent(waText)+'">'+t("wa")+'</a>'}
  }
  if(mine&&p.file_path)h+='<button class="btn g lg" style="margin-top:8px" data-dl="'+esc(p.file_path)+'">'+t("download")+'</button>';
  if(mine||isAdmin())h+='<a class="btn g lg" style="margin-top:8px" href="#/dashboard/edit/'+p.id+'">'+L("تعديل","Edit")+'</a>';
  bb.innerHTML=h+'<div style="height:14px"></div>';
  bb.querySelectorAll("[data-dl]").forEach(function(b){b.onclick=async function(){var r=await sb.storage.from("files").createSignedUrl(b.dataset.dl,120);if(r.error)toast(L("لازم تسجّل دخول وتكون اشتريت المنتج.","Sign in and own this item to download."));else window.open(r.data.signedUrl,"_blank")}});
  var ob=bb.querySelector("[data-order]");if(ob)ob.onclick=function(){if(!S.user){toast(L("سجّل دخول الأول.","Please sign in first."));go("#/login?next="+encodeURIComponent("#/item/"+slug));return}orderModal(p)};
  setTitle(pick(p,"title_ar","title"));
}
function orderModal(p){
  var m=document.createElement("div");m.className="modal";
  m.innerHTML='<div class="box"><h2 style="margin-top:0">'+t("req")+'</h2><p class="meta">'+esc(pick(p,"title_ar","title"))+' · '+esc(money(p))+'</p><form><div class="field"><label>'+L("وسيلة التواصل (واتساب أو إيميل)","Contact (WhatsApp or email)")+'</label><input class="in" name="contact" required></div><div class="field"><label>'+L("ملاحظة (اختياري)","Note (optional)")+'</label><textarea class="in" name="message" rows="3"></textarea></div><div style="display:flex;gap:8px"><button class="btn">'+L("ابعت الطلب","Send request")+'</button><button type="button" class="btn g" data-x>'+L("إلغاء","Cancel")+'</button></div></form></div>';
  document.body.appendChild(m);m.querySelector("[data-x]").onclick=function(){m.remove()};
  m.querySelector("form").onsubmit=async function(e){e.preventDefault();var f=e.target;var r=await sb.from("orders").insert({product_id:p.id,buyer_id:S.user.id,contact:f.contact.value,message:f.message.value});if(r.error){toast(r.error.message)}else{m.remove();toast(L("الطلب وصل. هنتواصل معاك بتفاصيل الدفع.","Request sent. We'll contact you with payment details."))}};
}
async function viewAuthor(id){
  render("",'<div class="loading">…</div>');
  var pr=await sb.from("profiles").select("*").eq("id",id).maybeSingle();
  var r=await sb.from("products").select(PSEL).eq("author_id",id).eq("status","approved").order("created_at",{ascending:false});
  var n=pr.data?pr.data.display_name:"—";
  render("",'<div class="page-h"><div class="wrap"><div class="crumbs"><a href="#/">'+t("home")+'</a></div><h1>'+esc(n)+'</h1><div class="meta">'+(r.data||[]).length+' '+L("منتج","items")+'</div></div></div><div class="wrap sec">'+((r.data||[]).length?'<div class="grid">'+r.data.map(card).join("")+'</div>':'<div class="empty">'+t("noitems")+'</div>')+'</div>');
}
function viewAuth(mode,h){
  var next=qs(h).next||"#/dashboard",su=mode==="signup";
  render("",'<div class="wrap"><div class="panel auth"><h1>'+(su?L("حساب كاتب جديد","Create author account"):L("تسجيل الدخول","Sign in"))+'</h1><p class="meta">'+(su?L("ببلاش. ارفع منتجاتك وفريق VIZORA بيراجعها.","Free. Upload your items and the VIZORA team reviews them."):L("ادخل للوحة التحكم.","Open your dashboard."))+'</p><form>'+
  (su?'<div class="field"><label>'+L("الاسم الظاهر","Display name")+'</label><input class="in" name="name" required maxlength="40"></div>':'')+
  '<div class="field"><label>'+L("الإيميل","Email")+'</label><input class="in" type="email" name="email" required autocomplete="email"></div><div class="field"><label>'+L("كلمة المرور","Password")+'</label><input class="in" type="password" name="pw" required minlength="8" autocomplete="'+(su?"new-password":"current-password")+'">'+(su?'<small>'+L("٨ حروف على الأقل","At least 8 characters")+'</small>':'')+'</div><button class="btn lg">'+(su?t("signup"):t("login"))+'</button></form><p class="meta" style="margin-top:14px">'+(su?L("عندك حساب؟ ","Have an account? ")+'<a href="#/login">'+t("login")+'</a>':L("مفيش حساب؟ ","No account? ")+'<a href="#/signup">'+t("signup")+'</a>')+'</p></div></div>');
  document.querySelector(".auth form").onsubmit=async function(e){e.preventDefault();var f=e.target,btn=f.querySelector("button");btn.disabled=true;var r;
    if(su)r=await sb.auth.signUp({email:f.email.value,password:f.pw.value,options:{data:{display_name:f.name.value}}});else r=await sb.auth.signInWithPassword({email:f.email.value,password:f.pw.value});
    btn.disabled=false;if(r.error){toast(r.error.message);return}
    if(su&&!r.data.session){toast(L("اتعمل الحساب. سجّل دخول.","Account created. Please sign in."));go("#/login");return}
    await loadSession();go(next)};
}

/* ---------- dashboard ---------- */
function dnav(active){return '<aside class="dnav"><a class="'+(active==="items"?"on":"")+'" href="#/dashboard">'+L("منتجاتي","My items")+'</a><a class="'+(active==="new"?"on":"")+'" href="#/dashboard/new">+ '+L("منتج جديد","Submit item")+'</a><a class="'+(active==="orders"?"on":"")+'" href="#/dashboard/orders">'+L("الطلبات","Orders")+'</a><a class="'+(active==="profile"?"on":"")+'" href="#/dashboard/profile">'+L("الحساب","Profile")+'</a></aside>'}
function needAuth(){if(!S.user){go("#/login?next="+encodeURIComponent(location.hash));return true}return false}
async function viewDash(h){
  if(needAuth())return;var sec=h.replace(/^#\/dashboard\/?/,"").split("?")[0];
  render("",'<div class="wrap dash">'+dnav(sec.indexOf("edit")===0?"new":sec||"items")+'<div id="dc"><div class="loading">…</div></div></div>');var dc=document.getElementById("dc");
  if(sec==="new")return form(dc,null);
  if(sec.indexOf("edit/")===0){var r=await sb.from("products").select("*").eq("id",sec.slice(5)).maybeSingle();return form(dc,r.data)}
  if(sec==="profile")return profile(dc);
  if(sec==="orders")return myOrders(dc);
  var rs=await sb.from("products").select("*").eq("author_id",S.user.id).order("created_at",{ascending:false});var ps=rs.data||[];
  var ap=ps.filter(function(p){return p.status==="approved"}).length,pe=ps.filter(function(p){return p.status==="pending"}).length;
  dc.innerHTML='<h1 style="margin-top:0">'+L("أهلًا ","Hi ")+esc(S.profile?S.profile.display_name:"")+'</h1><div class="kpis"><div class="kpi"><b>'+ps.length+'</b><span>'+L("منتجات","Items")+'</span></div><div class="kpi"><b>'+ap+'</b><span>'+L("منشورة","Live")+'</span></div><div class="kpi"><b>'+pe+'</b><span>'+L("بتتراجع","In review")+'</span></div><div class="kpi"><b>'+ps.reduce(function(s,p){return s+(p.sales||0)},0)+'</b><span>'+t("sales")+'</span></div></div>'+
  (ps.length?'<div class="table-w"><table><tr><th></th><th>'+L("المنتج","Item")+'</th><th>'+t("pricef")+'</th><th>'+L("الحالة","Status")+'</th><th></th></tr>'+ps.map(function(p){return '<tr><td><img class="tn" src="'+esc(thumbUrl(p))+'" alt=""></td><td><b>'+esc(p.title)+'</b><br><span class="meta">'+esc(catName(p.category))+'</span>'+(p.admin_note?'<br><span class="meta" style="color:var(--bad)">'+esc(p.admin_note)+'</span>':'')+'</td><td>'+esc(money(p))+'</td><td><span class="pill '+p.status+'">'+statusLbl(p.status)+'</span></td><td style="white-space:nowrap"><a class="btn o sm" href="#/dashboard/edit/'+p.id+'">'+L("تعديل","Edit")+'</a> <button class="btn bad sm" data-del="'+p.id+'">'+L("حذف","Delete")+'</button></td></tr>'}).join("")+'</table></div>':'<div class="empty">'+L("لسه معندكش منتجات. ","No items yet. ")+'<a href="#/dashboard/new">'+L("ارفع أول منتج","Submit your first item")+'</a></div>');
  dc.querySelectorAll("[data-del]").forEach(function(b){b.onclick=async function(){if(!confirm(L("متأكد؟","Delete this item?")))return;var r=await sb.from("products").delete().eq("id",b.dataset.del);if(r.error)toast(r.error.message);else viewDash(h)}});
}
function statusLbl(s){return {pending:L("بيتراجع","Pending review"),approved:L("منشور","Live"),rejected:L("مرفوض","Rejected")}[s]||s}
function slugify(s){return (s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function form(dc,p){
  var admin=isAdmin();p=p||{};var edit=!!p.id;
  if(edit&&!admin&&p.author_id!==S.user.id){dc.innerHTML='<div class="empty">—</div>';return}
  dc.innerHTML='<h1 style="margin-top:0">'+(edit?L("تعديل المنتج","Edit item"):L("منتج جديد","Submit a new item"))+'</h1>'+(edit&&!admin?'<div class="note">'+L("أي تعديل بيرجّع المنتج للمراجعة.","Saving changes sends the item back to review.")+'</div>':'')+
  '<form class="panel"><div class="two"><div class="field"><label>'+L("الاسم (English)","Title (English)")+' *</label><input class="in" name="title" required maxlength="120" value="'+esc(p.title||"")+'"></div><div class="field"><label>'+L("الاسم (عربي)","Title (Arabic)")+'</label><input class="in" name="title_ar" maxlength="120" value="'+esc(p.title_ar||"")+'"></div></div>'+
  '<div class="two"><div class="field"><label>'+L("وصف قصير (English)","Short summary (English)")+' *</label><textarea class="in" name="summary" rows="2" required maxlength="300">'+esc(p.summary||"")+'</textarea></div><div class="field"><label>'+L("وصف قصير (عربي)","Short summary (Arabic)")+'</label><textarea class="in" name="summary_ar" rows="2" maxlength="300">'+esc(p.summary_ar||"")+'</textarea></div></div>'+
  '<div class="field"><label>'+L("الوصف الكامل","Full description")+'</label><textarea class="in" name="description" rows="5">'+esc(p.description||"")+'</textarea></div>'+
  '<div class="two"><div class="field"><label>'+L("المميزات (سطر لكل ميزة، English)","Features (one per line)")+'</label><textarea class="in" name="features" rows="5">'+esc((p.features||[]).join("\n"))+'</textarea></div><div class="field"><label>'+L("المميزات (عربي)","Features (Arabic)")+'</label><textarea class="in" name="features_ar" rows="5">'+esc((p.features_ar||[]).join("\n"))+'</textarea></div></div>'+
  '<div class="two"><div class="field"><label>'+L("القسم","Category")+'</label><select class="in" name="category">'+CATS.map(function(c){return '<option value="'+c[0]+'" '+((p.category||"ready-websites")===c[0]?"selected":"")+'>'+c[1]+' / '+c[2]+'</option>'}).join("")+'</select></div><div class="field"><label>'+L("الإصدار","Version")+'</label><input class="in" name="version" value="'+esc(p.version||"1.0")+'"></div></div>'+
  '<div class="two"><div class="field"><label>'+L("السعر (0 = مجاني)","Price (0 = free)")+'</label><input class="in" type="number" min="0" step="0.01" name="price" value="'+esc(p.price==null?0:p.price)+'"></div><div class="field"><label>'+L("العملة","Currency")+'</label><select class="in" name="currency"><option>USD</option><option '+(p.currency==="EGP"?"selected":"")+'>EGP</option></select></div></div>'+
  '<div class="two"><div class="field"><label>'+L("رابط الديمو","Live demo URL")+'</label><input class="in" type="url" name="demo_url" placeholder="https://" value="'+esc(p.demo_url||"")+'"></div><div class="field"><label>'+L("رابط GitHub (اختياري)","GitHub URL (optional)")+'</label><input class="in" type="url" name="repo_url" value="'+esc(p.repo_url||"")+'"></div></div>'+
  '<div class="field"><label>'+L("وسوم (مفصولة بفاصلة)","Tags (comma separated)")+'</label><input class="in" name="tags" value="'+esc((p.tags||[]).join(", "))+'"></div>'+
  '<div class="two"><div class="field"><label>'+L("صورة المعاينة (JPG/PNG، يفضل 590×300)","Preview image (JPG/PNG, 590×300 recommended)")+'</label><input class="in" type="file" name="thumb" accept="image/*">'+(p.thumbnail_url?'<small>'+L("فيه صورة حالية، ارفع واحدة تانية لو عايز تغيّرها.","A thumbnail exists. Upload another to replace it.")+'</small>':'')+'</div><div class="field"><label>'+L("ملف المنتج (ZIP، حتى 50MB)","Item file (ZIP, up to 50 MB)")+'</label><input class="in" type="file" name="file" accept=".zip,.rar,.7z">'+(p.file_path?'<small>'+L("فيه ملف حالي.","A file is already uploaded.")+'</small>':'')+'</div></div>'+
  (admin&&edit?'<div class="note" style="margin-top:6px"><b>'+L("إعدادات الإدارة","Admin")+'</b><div class="two"><div class="field"><label>'+L("الحالة","Status")+'</label><select class="in" name="status">'+["pending","approved","rejected"].map(function(s){return '<option '+(p.status===s?"selected":"")+'>'+s+'</option>'}).join("")+'</select></div><div class="field"><label>'+L("مميز","Featured")+'</label><select class="in" name="featured"><option value="false">no</option><option value="true" '+(p.featured?"selected":"")+'>yes</option></select></div></div><div class="field"><label>'+L("ملاحظة للكاتب","Note to author")+'</label><input class="in" name="admin_note" value="'+esc(p.admin_note||"")+'"></div></div>':'')+
  '<button class="btn" style="min-width:160px">'+(edit?L("حفظ","Save"):L("ابعت للمراجعة","Submit for review"))+'</button> <span class="meta" id="fmsg"></span></form>';
  dc.querySelector("form").onsubmit=async function(e){
    e.preventDefault();var f=e.target,btn=f.querySelector("button"),msg=document.getElementById("fmsg");btn.disabled=true;msg.textContent="…";
    try{
      var uid=edit?p.author_id:S.user.id,row={title:f.title.value.trim(),title_ar:f.title_ar.value.trim(),summary:f.summary.value.trim(),summary_ar:f.summary_ar.value.trim(),description:f.description.value,category:f.category.value,version:f.version.value,price:Number(f.price.value||0),currency:f.currency.value,demo_url:f.demo_url.value.trim(),repo_url:f.repo_url.value.trim(),
        features:f.features.value.split("\n").map(function(x){return x.trim()}).filter(Boolean),features_ar:f.features_ar.value.split("\n").map(function(x){return x.trim()}).filter(Boolean),tags:f.tags.value.split(",").map(function(x){return x.trim()}).filter(Boolean)};
      var th=f.thumb.files[0],fl=f.file.files[0],stamp=Date.now();
      if(th){if(th.size>3e6)throw new Error(L("الصورة أكبر من 3MB","Image over 3 MB"));var tp=uid+"/"+stamp+"-"+th.name.replace(/[^a-zA-Z0-9._-]/g,"_");var u=await sb.storage.from("thumbs").upload(tp,th,{contentType:th.type});if(u.error)throw u.error;row.thumbnail_url=sb.storage.from("thumbs").getPublicUrl(tp).data.publicUrl}
      if(fl){if(fl.size>50*1024*1024)throw new Error(L("الملف أكبر من 50MB","File over 50 MB"));var fp=uid+"/"+stamp+"-"+fl.name.replace(/[^a-zA-Z0-9._-]/g,"_");var u2=await sb.storage.from("files").upload(fp,fl);if(u2.error)throw u2.error;row.file_path=fp}
      if(admin&&edit){row.status=f.status.value;row.featured=f.featured.value==="true";row.admin_note=f.admin_note.value}
      var r;
      if(edit)r=await sb.from("products").update(row).eq("id",p.id);
      else{row.author_id=S.user.id;row.slug=(slugify(row.title)||"item")+"-"+Math.random().toString(36).slice(2,6);r=await sb.from("products").insert(row)}
      if(r.error)throw r.error;
      toast(edit?L("اتحفظ.","Saved."):L("اتبعت للمراجعة.","Submitted for review."));go(admin&&edit?"#/admin":"#/dashboard");
    }catch(err){msg.textContent=err.message||String(err);btn.disabled=false}
  };
}
async function profile(dc){
  var p=S.profile||{};dc.innerHTML='<h1 style="margin-top:0">'+L("الحساب","Profile")+'</h1><form class="panel" style="max-width:480px"><div class="field"><label>'+L("الاسم الظاهر","Display name")+'</label><input class="in" name="n" value="'+esc(p.display_name||"")+'" maxlength="40"></div><div class="field"><label>'+L("الإيميل","Email")+'</label><input class="in" disabled value="'+esc(S.user.email)+'"></div><button class="btn">'+L("حفظ","Save")+'</button></form>';
  dc.querySelector("form").onsubmit=async function(e){e.preventDefault();var r=await sb.from("profiles").update({display_name:e.target.n.value}).eq("id",S.user.id);if(r.error)toast(r.error.message);else{await loadSession();toast(L("اتحفظ.","Saved."))}};
}
async function myOrders(dc){
  var r=await sb.from("orders").select("*, product:products(id,slug,title,title_ar,price,currency,file_path,author_id)").order("created_at",{ascending:false});var os=r.data||[];
  var mineBuy=os.filter(function(o){return o.buyer_id===S.user.id}),forMe=os.filter(function(o){return o.buyer_id!==S.user.id});
  function rows(a,sell){return '<div class="table-w"><table><tr><th>'+L("المنتج","Item")+'</th><th>'+t("pricef")+'</th><th>'+L("الحالة","Status")+'</th><th></th></tr>'+a.map(function(o){var p=o.product||{};return '<tr><td>'+esc(pick(p,"title_ar","title"))+'<br><span class="meta">'+new Date(o.created_at).toLocaleDateString("en-GB")+(sell?" · "+esc(o.contact):"")+'</span></td><td>'+esc(money(p))+'</td><td><span class="pill '+o.status+'">'+o.status+'</span></td><td>'+(!sell&&(o.status==="paid"||o.status==="delivered")&&p.file_path?'<button class="btn sm" data-dl="'+esc(p.file_path)+'">'+t("download")+'</button>':'')+'</td></tr>'}).join("")+'</table></div>'}
  dc.innerHTML='<h1 style="margin-top:0">'+L("طلباتي","My purchases")+'</h1>'+(mineBuy.length?rows(mineBuy,false):'<div class="empty">'+L("مفيش طلبات.","No purchases yet.")+'</div>')+(forMe.length?'<h2 style="margin-top:26px">'+L("طلبات على منتجاتي","Requests on my items")+'</h2>'+rows(forMe,true):'');
  dc.querySelectorAll("[data-dl]").forEach(function(b){b.onclick=async function(){var r=await sb.storage.from("files").createSignedUrl(b.dataset.dl,120);if(r.error)toast(r.error.message);else window.open(r.data.signedUrl,"_blank")}});
}

/* ---------- admin ---------- */
async function viewAdmin(h){
  if(needAuth())return;if(!isAdmin()){render("",'<div class="wrap"><div class="empty" style="margin:40px 0">'+L("الصفحة دي للإدارة بس.","Admins only.")+'</div></div>');return}
  var tab=qs(h).tab||"queue";
  var tabs=[["queue",L("المراجعة","Review queue")],["items",L("كل المنتجات","All items")],["orders",L("الطلبات","Orders")],["users",L("المستخدمين","Users")]];
  render("",'<div class="wrap dash"><aside class="dnav"><b style="display:block;padding:8px 12px">'+t("admin")+'</b>'+tabs.map(function(x){return '<a class="'+(tab===x[0]?"on":"")+'" href="#/admin?tab='+x[0]+'">'+x[1]+'</a>'}).join("")+'<a href="#/dashboard/new">+ '+L("منتج جديد","New item")+'</a></aside><div id="dc"><div class="loading">…</div></div></div>');
  var dc=document.getElementById("dc");
  var all=(await sb.from("products").select(PSEL).order("created_at",{ascending:false})).data||[];
  if(tab==="queue"){
    var q=all.filter(function(p){return p.status==="pending"});
    dc.innerHTML='<h1 style="margin-top:0">'+L("قائمة المراجعة","Review queue")+' <span class="pill pending">'+q.length+'</span></h1>'+(q.length?'<div class="q">'+q.map(function(p){return '<div class="qc"><img src="'+esc(thumbUrl(p))+'" alt=""><div class="b"><b>'+esc(p.title)+'</b><div class="meta">'+esc(catName(p.category))+' · '+esc(money(p))+' · '+t("by")+' '+esc(p.author&&p.author.display_name)+'</div><div style="font-size:14px">'+esc(p.summary)+'</div>'+(p.demo_url?'<a href="'+esc(p.demo_url)+'" target="_blank" rel="noopener">'+t("preview")+' ↗</a>':'')+(p.file_path?'<button class="btn g sm" data-dl="'+esc(p.file_path)+'">'+L("نزّل الملف","Download file")+'</button>':'<span class="meta">'+L("بدون ملف","No file")+'</span>')+'<input class="in" placeholder="'+L("ملاحظة للكاتب (للرفض)","Note to author (for rejection)")+'" data-note="'+p.id+'"><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn ok sm" data-st="approved" data-id="'+p.id+'">'+L("اعتماد","Approve")+'</button><button class="btn bad sm" data-st="rejected" data-id="'+p.id+'">'+L("رفض","Reject")+'</button><a class="btn g sm" href="#/dashboard/edit/'+p.id+'">'+L("تعديل","Edit")+'</a></div></div></div>'}).join("")+'</div>':'<div class="empty">'+L("مفيش حاجة مستنية مراجعة.","Nothing waiting for review.")+'</div>');
    dc.querySelectorAll("[data-st]").forEach(function(b){b.onclick=async function(){var note=dc.querySelector('[data-note="'+b.dataset.id+'"]').value;var r=await sb.from("products").update({status:b.dataset.st,admin_note:b.dataset.st==="rejected"?note:""}).eq("id",b.dataset.id);if(r.error)toast(r.error.message);else{toast("OK");viewAdmin(h)}}});
  }
  if(tab==="items"){
    dc.innerHTML='<h1 style="margin-top:0">'+L("كل المنتجات","All items")+' ('+all.length+')</h1><div class="table-w"><table><tr><th></th><th>'+L("المنتج","Item")+'</th><th>'+L("الكاتب","Author")+'</th><th>'+t("pricef")+'</th><th>'+L("الحالة","Status")+'</th><th>★</th><th></th></tr>'+all.map(function(p){return '<tr><td><img class="tn" src="'+esc(thumbUrl(p))+'" alt=""></td><td><a href="#/item/'+esc(p.slug||p.id)+'"><b>'+esc(p.title)+'</b></a><br><span class="meta">'+esc(catName(p.category))+'</span></td><td>'+esc(p.author&&p.author.display_name)+'</td><td>'+esc(money(p))+'</td><td><select class="in" style="padding:5px" data-s="'+p.id+'">'+["pending","approved","rejected"].map(function(s){return '<option '+(p.status===s?"selected":"")+'>'+s+'</option>'}).join("")+'</select></td><td><input type="checkbox" data-f="'+p.id+'" '+(p.featured?"checked":"")+'></td><td style="white-space:nowrap"><a class="btn o sm" href="#/dashboard/edit/'+p.id+'">'+L("تعديل","Edit")+'</a> <button class="btn bad sm" data-del="'+p.id+'">'+L("حذف","Delete")+'</button></td></tr>'}).join("")+'</table></div>';
    dc.querySelectorAll("[data-s]").forEach(function(s){s.onchange=async function(){var r=await sb.from("products").update({status:s.value}).eq("id",s.dataset.s);toast(r.error?r.error.message:"OK")}});
    dc.querySelectorAll("[data-f]").forEach(function(s){s.onchange=async function(){var r=await sb.from("products").update({featured:s.checked}).eq("id",s.dataset.f);toast(r.error?r.error.message:"OK")}});
    dc.querySelectorAll("[data-del]").forEach(function(b){b.onclick=async function(){if(!confirm(L("حذف نهائي؟","Delete permanently?")))return;var r=await sb.from("products").delete().eq("id",b.dataset.del);if(r.error)toast(r.error.message);else viewAdmin(h)}});
  }
  if(tab==="orders"){
    var os=(await sb.from("orders").select("*, product:products(title,title_ar,price,currency), buyer:profiles!orders_buyer_id_fkey(display_name)").order("created_at",{ascending:false})).data||[];
    dc.innerHTML='<h1 style="margin-top:0">'+L("الطلبات","Purchase requests")+' ('+os.length+')</h1>'+(os.length?'<div class="table-w"><table><tr><th>'+L("المنتج","Item")+'</th><th>'+L("المشتري","Buyer")+'</th><th>'+L("التواصل","Contact")+'</th><th>'+L("الحالة","Status")+'</th></tr>'+os.map(function(o){var p=o.product||{};return '<tr><td>'+esc(p.title)+'<br><span class="meta">'+esc(money(p))+' · '+new Date(o.created_at).toLocaleDateString("en-GB")+'</span></td><td>'+esc(o.buyer&&o.buyer.display_name)+'</td><td>'+esc(o.contact)+(o.message?'<br><span class="meta">'+esc(o.message)+'</span>':'')+'</td><td><select class="in" style="padding:5px" data-o="'+o.id+'">'+["requested","paid","delivered","cancelled"].map(function(s){return '<option '+(o.status===s?"selected":"")+'>'+s+'</option>'}).join("")+'</select></td></tr>'}).join("")+'</table></div>':'<div class="empty">'+L("مفيش طلبات لسه.","No requests yet.")+'</div>');
    dc.querySelectorAll("[data-o]").forEach(function(s){s.onchange=async function(){var r=await sb.from("orders").update({status:s.value}).eq("id",s.dataset.o);toast(r.error?r.error.message:"OK")}});
  }
  if(tab==="users"){
    var us=(await sb.from("profiles").select("*").order("created_at",{ascending:false})).data||[];
    dc.innerHTML='<h1 style="margin-top:0">'+L("المستخدمين","Users")+' ('+us.length+')</h1><div class="table-w"><table><tr><th>'+L("الاسم","Name")+'</th><th>'+L("الدور","Role")+'</th><th>'+L("انضم","Joined")+'</th></tr>'+us.map(function(u){return '<tr><td>'+esc(u.display_name)+'</td><td><select class="in" style="padding:5px" data-u="'+u.id+'" '+(u.id===S.user.id?"disabled":"")+'><option '+(u.role==="author"?"selected":"")+'>author</option><option '+(u.role==="admin"?"selected":"")+'>admin</option></select></td><td>'+new Date(u.created_at).toLocaleDateString("en-GB")+'</td></tr>'}).join("")+'</table></div>';
    dc.querySelectorAll("[data-u]").forEach(function(s){s.onchange=async function(){var r=await sb.from("profiles").update({role:s.value}).eq("id",s.dataset.u);toast(r.error?r.error.message:"OK")}});
  }
  dc.querySelectorAll("[data-dl]").forEach(function(b){b.onclick=async function(){var r=await sb.storage.from("files").createSignedUrl(b.dataset.dl,120);if(r.error)toast(r.error.message);else window.open(r.data.signedUrl,"_blank")}});
}

/* ---------- router + global events ---------- */
async function route(){
  var h=location.hash||"#/";
  try{
    if(h==="#/"||h==="#"||h==="")return await viewHome();
    if(h.indexOf("#/items")===0)return await viewItems(h);
    if(h.indexOf("#/item/")===0)return await viewItem(decodeURIComponent(h.slice(7).split("?")[0]));
    if(h.indexOf("#/author/")===0)return await viewAuthor(h.slice(9));
    if(h.indexOf("#/login")===0)return viewAuth("login",h);
    if(h.indexOf("#/signup")===0)return viewAuth("signup",h);
    if(h.indexOf("#/dashboard")===0)return await viewDash(h);
    if(h.indexOf("#/admin")===0)return await viewAdmin(h);
    return await viewHome();
  }catch(e){console.error(e);$app.innerHTML='<div class="wrap"><div class="empty" style="margin:60px 0">'+esc(e.message||e)+'</div></div>'}
}
document.addEventListener("click",async function(e){
  var b=e.target.closest("[data-act]");if(!b)return;
  if(b.dataset.act==="logout"){await sb.auth.signOut();S.user=null;S.profile=null;go("#/");route()}
  if(b.dataset.act==="lang"){lang=lang==="ar"?"en":"ar";localStorage.setItem("vz_lang",lang);document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";route()}
});
document.addEventListener("submit",function(e){var f=e.target.closest("[data-form=search]");if(f){e.preventDefault();go("#/items?q="+encodeURIComponent(f.q.value))}});
window.addEventListener("hashchange",route);
sb.auth.onAuthStateChange(function(ev){if(ev==="SIGNED_OUT"){S.user=null;S.profile=null}});
document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";
loadSession().then(route);
})();
