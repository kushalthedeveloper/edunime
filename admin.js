import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id), status=$("adminStatus"), workspace=$("adminWorkspace");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function message(text,type="info"){status.textContent=text;status.className="admin-message"+(type==="error"?" error":type==="success"?" success":"")}
async function loadRows(){
 const {data,error}=await supabase.from("syllabus_nodes").select("id,title,node_type,track_type,academic_year,board_name,exam_name,source_url,verification_status").order("academic_year",{ascending:false}).order("title").limit(500);
 if(error)throw error;
 const drafts=(data||[]).filter(x=>x.verification_status!=="published"&&x.verification_status!=="archived");
 const published=(data||[]).filter(x=>x.verification_status==="published");
 $("draftList").innerHTML=drafts.length?drafts.map(x=>'<article class="admin-row"><div><strong>'+esc(x.title)+'</strong><small>'+esc([x.node_type,x.track_type,x.board_name||x.exam_name,x.academic_year].filter(Boolean).join(" · "))+'</small><small>'+(x.source_url?'<a href="'+esc(x.source_url)+'" target="_blank" rel="noopener">Review source</a>':"Missing source")+'</small></div><button data-publish="'+x.id+'" '+(!x.source_url?"disabled":"")+'>Publish</button></article>').join(""):'<p>No draft records.</p>';
 $("publishedList").innerHTML=published.length?published.map(x=>'<article class="admin-row"><div><strong>'+esc(x.title)+'</strong><small>'+esc([x.node_type,x.track_type,x.board_name||x.exam_name,x.academic_year].filter(Boolean).join(" · "))+'</small><small><a href="'+esc(x.source_url||"#")+'" target="_blank" rel="noopener">Official source</a></small></div><span>Published</span></article>').join(""):'<p>No published records yet.</p>';
}
async function init(){
 const {data:{user},error}=await supabase.auth.getUser();
 if(error)throw error;
 if(!user){location.href="account.html";return}
 if(user.app_metadata?.role!=="admin"){workspace.hidden=true;message("Access denied. This page is restricted to trusted Edunime administrators.","error");return}
 workspace.hidden=false;message("Administrator access verified.","success");await loadRows();
}
$("syllabusForm").addEventListener("submit",async event=>{
 event.preventDefault();const form=event.currentTarget, f=new FormData(form), source=String(f.get("source_url")||"").trim();
 if(!/^https:\/\//i.test(source))return message("Use a secure HTTPS URL for the official source.","error");
 const parent=String(f.get("parent_id")||"").trim();
 if(parent&&!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(parent))return message("Parent node ID must be a valid UUID.","error");
 const payload={track_type:f.get("track_type"),node_type:f.get("node_type"),academic_year:String(f.get("academic_year")).trim(),title:String(f.get("title")).trim(),board_name:String(f.get("board_name")||"").trim()||null,exam_name:String(f.get("exam_name")||"").trim()||null,class_level:String(f.get("class_level")||"").trim()||null,subject:String(f.get("subject")||"").trim()||null,parent_id:parent||null,source_url:source,description:String(f.get("description")||"").trim()||null,verification_status:"draft"};
 const {error}=await supabase.from("syllabus_nodes").insert(payload);
 if(error)return message(error.message,"error");
 form.reset();message("Syllabus item saved as a draft. Verify the source before publishing.","success");await loadRows();
});
$("draftList").addEventListener("click",async event=>{
 const button=event.target.closest("[data-publish]");if(!button)return;
 if(!confirm("Have you checked this item against the official source and correct academic year?"))return;
 const {error}=await supabase.from("syllabus_nodes").update({verification_status:"published",verified_at:new Date().toISOString()}).eq("id",button.dataset.publish);
 if(error)return message(error.message,"error");
 message("Syllabus item published.","success");await loadRows();
});
init().catch(error=>message("Could not load content studio: "+error.message,"error"));
