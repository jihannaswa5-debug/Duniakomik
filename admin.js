const configured=window.DUNIAKOMIK_SUPABASE_URL?.startsWith("https://")&&window.DUNIAKOMIK_SUPABASE_ANON_KEY&&!window.DUNIAKOMIK_SUPABASE_ANON_KEY.includes("TEMPEL");
const db=configured?window.supabase.createClient(window.DUNIAKOMIK_SUPABASE_URL,window.DUNIAKOMIK_SUPABASE_ANON_KEY):null;
const $=s=>document.querySelector(s);let user=null;
const msg=(s,t)=>$(s).textContent=t;
async function check(){
  if(!db){
    msg("#loginStatus","Konfigurasi Supabase belum diisi.");
    return;
  }
  const {data}=await db.auth.getSession();
  if(data.session){
    user=data.session.user;
    await verifyAdmin();
  }
}

async function verifyAdmin(){
  const {data,error}=await db
    .from("admin_users")
    .select("user_id")
    .eq("user_id",user.id)
    .maybeSingle();

  if(error){
    msg("#loginStatus","Error database: "+error.message);
    return;
  }

  if(!data){
    msg("#loginStatus","UID tidak ditemukan di admin_users.");
    return;
  }

  $("#loginPanel").classList.add("hidden");
  $("#uploadPanel").classList.remove("hidden");
  await loadComics();
}
$("#login").onclick=async()=>{if(!db){msg("#loginStatus","Konfigurasi Supabase belum diisi.");return;}msg("#loginStatus","Memeriksa akun...");const {data,error}=await db.auth.signInWithPassword({email:$("#email").value,password:$("#password").value});if(error){msg("#loginStatus",error.message);return;}user=data.user;await verifyAdmin();};
$("#logout").onclick=async()=>{await db.auth.signOut();location.reload();};
async function loadComics(){const {data}=await db.from("comics").select("id,title").order("created_at",{ascending:false});$("#comicSelect").innerHTML=(data||[]).map(c=>`<option value="${c.id}">${c.title.replace(/[<>&"]/g,"")}</option>`).join("");}
$("#createComic").onclick=async()=>{msg("#uploadStatus","Menyimpan komik...");const title=$("#title").value.trim(),file=$("#cover").files[0];if(!title||!file){msg("#uploadStatus","Isi judul dan pilih cover.");return;}const path=`covers/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;let up=await db.storage.from("comic-images").upload(path,file);if(up.error){msg("#uploadStatus",up.error.message);return;}const {data:url}=db.storage.from("comic-images").getPublicUrl(path);const {error}=await db.from("comics").insert({title,genre:$("#genre").value,description:$("#description").value,cover_url:url.publicUrl});if(error){msg("#uploadStatus",error.message);return;}msg("#uploadStatus","Komik berhasil disimpan!");$("#title").value="";$("#description").value="";$("#cover").value="";await loadComics();};
$("#createChapter").onclick=async()=>{msg("#uploadStatus","Mengunggah chapter...");const comic=$("#comicSelect").value,no=Number($("#chapterNo").value),files=[...$("#pages").files];if(!comic||!no||!files.length){msg("#uploadStatus","Pilih komik, nomor chapter, dan gambar halaman.");return;}const {data:ch,error:ce}=await db.from("chapters").insert({comic_id:comic,chapter_number:no,title:$("#chapterTitle").value}).select().single();if(ce){msg("#uploadStatus",ce.message);return;}for(let i=0;i<files.length;i++){const f=files[i],path=`pages/${ch.id}/${String(i+1).padStart(3,"0")}-${f.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;const up=await db.storage.from("comic-images").upload(path,f);if(up.error){msg("#uploadStatus",`Gagal upload halaman ${i+1}: ${up.error.message}`);return;}const {data:url}=db.storage.from("comic-images").getPublicUrl(path);const ins=await db.from("pages").insert({chapter_id:ch.id,page_number:i+1,image_url:url.publicUrl});if(ins.error){msg("#uploadStatus",ins.error.message);return;}}msg("#uploadStatus",`Chapter ${no} berhasil diterbitkan dengan ${files.length} halaman.`);$("#chapterNo").value="";$("#chapterTitle").value="";$("#pages").value="";};
check();