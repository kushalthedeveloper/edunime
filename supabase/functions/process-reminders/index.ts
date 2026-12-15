import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}});
const esc=(v:string)=>v.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
Deno.serve(async req=>{
 if(req.method!=="POST")return json({error:"Method not allowed"},405);
 const secret=Deno.env.get("EDUNIME_CRON_SECRET");if(!secret||req.headers.get("x-edunime-cron-secret")!==secret)return json({error:"Unauthorized"},401);
 const resend=Deno.env.get("RESEND_API_KEY"),from=Deno.env.get("EMAIL_FROM");if(!resend||!from)return json({error:"Email delivery is not configured."},503);
 const now=new Date(),{data:due,error}=await db.from("reminders").select("id,user_id,title,message,remind_at,repeat_rule").eq("status","scheduled").lte("remind_at",now.toISOString()).order("remind_at").limit(100);
 if(error)return json({error:"Could not load reminders."},500);let sent=0,failed=0;
 for(const r of due||[]){
  const {data:userData,error:userError}=await db.auth.admin.getUserById(r.user_id);const email=userData?.user?.email;if(userError||!email){failed++;continue}
  const {data:prefs}=await db.from("notification_preferences").select("email_enabled").eq("user_id",r.user_id).maybeSingle();if(prefs?.email_enabled===false)continue;
  const response=await fetch("https://api.resend.com/emails",{method:"POST",headers:{"Authorization":"Bearer "+resend,"Content-Type":"application/json"},body:JSON.stringify({from,to:[email],subject:"Edunime study reminder: "+r.title,html:"<main style='font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px'><h2>Your study reminder</h2><h3>"+esc(r.title)+"</h3><p>"+esc(r.message||"It is time for your planned study session.")+"</p><p><a href='https://kushalthedeveloper.github.io/edunime/study-planner.html'>Open Edunime planner</a></p></main>"})});
  if(!response.ok){failed++;continue}
  if(r.repeat_rule==="daily"||r.repeat_rule==="weekly"){const next=new Date(r.remind_at),step=r.repeat_rule==="daily"?1:7;do{next.setDate(next.getDate()+step)}while(next<=now);await db.from("reminders").update({remind_at:next.toISOString()}).eq("id",r.id)}else await db.from("reminders").update({status:"sent"}).eq("id",r.id);
  sent++;
 }
 return json({checked:(due||[]).length,sent,failed});
});