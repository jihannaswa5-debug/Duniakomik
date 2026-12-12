const ready = window.DUNIAKOMIK_SUPABASE_URL?.startsWith("https://") &&
  window.DUNIAKOMIK_SUPABASE_ANON_KEY && !window.DUNIAKOMIK_SUPABASE_ANON_KEY.includes("TEMPEL");
const db = ready ? window.supabase.createClient(window.DUNIAKOMIK_SUPABASE_URL, window.DUNIAKOMIK_SUPABASE_ANON_KEY) : null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function loadCatalog(){
 const root=$("#catalog"); if(!db){root.innerHTML='<p class="muted">Website siap dipasang. Admin perlu menyelesaikan konfigurasi database terlebih dahulu.</p>';return;}
 const {data,error}=await db.from("comics").select("*").order("created_at",{ascending:false});
 if(error){root.innerHTML='<p class="muted">Belum dapat memuat komik. Pastikan setup Supabase sudah selesai.</p>';return;}
 render(data||[]);
 function render(rows){root.innerHTML=rows.length?rows.map(c=>`<article class="comic" data-id="${c.id}"><img src="${esc(c.cover_url)}" alt=""><div class="comic-info"><h3>${esc(c.title)}</h3><p>${esc(c.genre||"Komik")}</p></div></article>`).join(""):'<p class="muted">Belum ada komik. Komik yang diterbitkan admin akan muncul di sini.</p>';
 root.querySelectorAll(".comic").forEach(el=>el.addEventListener("click",()=>showDetail(el.dataset.id)));}
 $("#search").addEventListener("input",e=>render((data||[]).filter(c=>c.title.toLowerCase().includes(e.target.value.toLowerCase()))));
}
async function showDetail(id){
 const sec=$("#detail"), reader=$("#reader");reader.classList.add("hidden");sec.classList.remove("hidden");sec.innerHTML='<p class="muted">Memuat...</p>';
 const {data:c}=await db.from("comics").select("*").eq("id",id).single();
 const {data:chs}=await db.from("chapters").select("*").eq("comic_id",id).order("chapter_number");
 sec.innerHTML=`<div class="detail-wrap"><img class="cover" src="${esc(c.cover_url)}"><div><p class="eyebrow">${esc(c.genre)}</p><h2>${esc(c.title)}</h2><p class="muted">${esc(c.description)}</p><h3>Daftar Chapter</h3><div id="chapters"></div></div></div>`;
 $("#chapters").innerHTML=(chs||[]).map(ch=>`<a class="chapter" href="#reader" data-id="${ch.id}">Chapter ${esc(ch.chapter_number)} — ${esc(ch.title||"")}</a>`).join("")||'<p class="muted">Belum ada chapter.</p>';
 $("#chapters").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>showReader(a.dataset.id)));
}
async function showReader(id){
 const sec=$("#reader");sec.classList.remove("hidden");sec.innerHTML='<p class="muted">Memuat halaman...</p>';
 const {data:pages}=await db.from("pages").select("*").eq("chapter_id",id).order("page_number");
 sec.innerHTML='<div class="reader-head"><h2>Halaman Komik</h2><a href="#katalog">Kembali</a></div>'+((pages||[]).map(p=>`<img class="page-img" src="${esc(p.image_url)}" alt="Halaman ${p.page_number}">`).join("")||'<p class="muted">Belum ada gambar halaman.</p>');
 sec.scrollIntoView({behavior:"smooth"});
}
$("#searchBtn").addEventListener("click",()=>{$("#search").focus();$("#katalog").scrollIntoView({behavior:"smooth"});});
loadCatalog();