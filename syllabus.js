import { supabase } from "./supabase-client.js";
const results=document.getElementById("syllabusResults");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderTree(nodes){
 const byParent=new Map();
 for(const node of nodes){const key=node.parent_id||"root";if(!byParent.has(key))byParent.set(key,[]);byParent.get(key).push(node)}
 const seen=new Set();
 function branch(parent,depth){
  return (byParent.get(parent)||[]).map(node=>{
   if(seen.has(node.id))return "";seen.add(node.id);
   const source=node.source_url&&/^https:\/\//i.test(node.source_url)?'<a href="'+esc(node.source_url)+'" target="_blank" rel="noopener noreferrer">Official source ↗</a>':"";
   return '<article class="syllabus-node" style="margin-left:'+Math.min(depth,5)*18+'px"><strong>'+esc(node.title)+'</strong><small>'+esc([node.node_type,node.subject,node.class_level,node.exam_name||node.board_name,node.academic_year].filter(Boolean).join(" · "))+'</small>'+(node.description?'<p>'+esc(node.description)+'</p>':"")+(source?'<p>'+source+'</p>':"")+'</article>'+branch(node.id,depth+1);
  }).join("");
 }
 return branch("root",0)+nodes.filter(n=>!seen.has(n.id)).map(n=>'<article class="syllabus-node"><strong>'+esc(n.title)+'</strong><small>'+esc([n.node_type,n.subject,n.class_level,n.exam_name||n.board_name,n.academic_year].filter(Boolean).join(" · "))+'</small></article>').join("");
}
document.getElementById("searchSyllabus").addEventListener("click",async()=>{
 results.textContent="Searching published syllabus…";
 const track=document.getElementById("track").value,year=document.getElementById("year").value.trim(),term=document.getElementById("exam").value.trim(),grade=document.getElementById("classLevel").value.trim(),subject=document.getElementById("subject").value.trim();
 let query=supabase.from("syllabus_nodes").select("id,parent_id,track_type,board_name,exam_name,class_level,academic_year,subject,node_type,title,description,sort_order,source_url").eq("verification_status","published").eq("track_type",track).order("sort_order").limit(1000);
 if(year)query=query.eq("academic_year",year);
 if(term)query=query.ilike(track==="board"?"board_name":"exam_name","%"+term+"%");
 if(grade)query=query.ilike("class_level","%"+grade+"%");
 if(subject)query=query.ilike("subject","%"+subject+"%");
 const {data,error}=await query;
 if(error){results.textContent="Could not load syllabus: "+error.message;return}
 if(!data?.length){results.innerHTML="<p>No reviewed syllabus entries match yet. Entries appear after an administrator checks the official source for the selected year.</p>";return}
 results.innerHTML=renderTree(data);
});
