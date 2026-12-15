import { supabase } from "./supabase-client.js";
const $=id=>document.getElementById(id),list=$("questionList"),status=$("practiceStatus");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let user=null;
async function load(){
 status.textContent="Loading published questions…";list.innerHTML="";
 const {data:{user:u},error:authError}=await supabase.auth.getUser();if(authError)throw authError;user=u;
 let q=supabase.from("practice_questions").select("id,track_type,board_name,exam_name,class_level,subject,topic,academic_year,language,question_type,prompt,options,difficulty,marks").eq("verification_status","published").order("created_at",{ascending:false}).limit(30);
 const track=$("track").value,exam=$("exam").value.trim(),subject=$("subject").value.trim();
 if(track)q=q.eq("track_type",track);if(exam)q=q.or("exam_name.ilike.%"+exam+"%,board_name.ilike.%"+exam+"%");if(subject)q=q.ilike("subject","%"+subject+"%");
 const {data,error}=await q;if(error)throw error;
 if(!data?.length){status.textContent="No reviewed practice questions match yet. Check back as verified questions are added.";return}
 status.textContent=data.length+" question(s) loaded. Sign in to submit and save attempts.";
 list.innerHTML=data.map((x,i)=>{let options=Array.isArray(x.options)?x.options:[];if(x.question_type==="true_false"&&!options.length)options=["True","False"];return '<article class="platform-question" data-question="'+x.id+'"><div class="platform-meta"><span class="platform-pill">'+esc(x.difficulty)+'</span><span>'+esc([x.track_type.replaceAll("_"," "),x.exam_name||x.board_name,x.class_level,x.subject,x.topic,x.academic_year].filter(Boolean).join(" · "))+'</span></div><h3>Question '+(i+1)+'</h3><p>'+esc(x.prompt)+'</p><div class="platform-options">'+options.map((o,j)=>'<button class="platform-option" type="button" data-answer="'+esc(JSON.stringify(o))+'">'+String.fromCharCode(65+j)+'. '+esc(o)+'</button>').join("")+'</div><div class="platform-feedback" hidden></div></article>'}).join("");
}
list.addEventListener("click",async e=>{
 const b=e.target.closest("[data-answer]"),short=e.target.closest("[data-submit-short]");if(!b&&!short)return;
 const card=(b||short).closest("[data-question]"),feedback=card.querySelector(".platform-feedback");
 if(!user){feedback.hidden=false;feedback.className="platform-answer";feedback.textContent="Sign in before submitting answers so your practice history can be saved.";return}
 const answer=short?card.querySelector(".platform-short-answer").value.trim():JSON.parse(b.dataset.answer);if(short&&!answer){feedback.hidden=false;feedback.className="platform-answer";feedback.textContent="Enter an answer first.";return}card.querySelectorAll("[data-answer],[data-submit-short],.platform-short-answer").forEach(x=>x.disabled=true);if(b)b.classList.add("selected");feedback.hidden=false;feedback.className="platform-answer";feedback.textContent="Checking answer…";
 const {data,error}=await supabase.functions.invoke("practice-submit",{body:{question_id:card.dataset.question,answer}});
 if(error){feedback.textContent="Could not check this answer: "+error.message+". Please sign in again and retry.";card.querySelectorAll("[data-answer],[data-submit-short],.platform-short-answer").forEach(x=>x.disabled=false);return}
 feedback.innerHTML='<strong>'+(data.correct?"Correct ✓":"Not quite")+'</strong><p>'+esc(data.message||"")+'</p>'+(data.explanation?'<p>'+esc(data.explanation)+'</p>':"")+'<small>Marks awarded: '+esc(data.marks_awarded)+'</small>';
});
$("loadQuestions").addEventListener("click",()=>load().catch(e=>{status.textContent=e.message;status.classList.add("error")}));
load().catch(e=>{status.textContent="Could not load practice: "+e.message;status.classList.add("error")});
