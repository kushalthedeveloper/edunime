import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const respond=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return respond({error:"Method not allowed"},405);
 const token=req.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");if(!token)return respond({error:"Sign in first."},401);
 const {data:{user},error:authError}=await db.auth.getUser(token);if(authError||!user)return respond({error:"Invalid session."},401);
 const apiKey=Deno.env.get("GEMINI_API_KEY");if(!apiKey)return respond({error:"AI generation is not configured. Add GEMINI_API_KEY to Edge Function secrets."},503);
 let input:any;try{input=await req.json()}catch{return respond({error:"Invalid request."},400)}
 const subject=String(input.subject||"").trim().slice(0,180);if(subject.length<2)return respond({error:"Enter a topic."},400);
 const raw=input.context&&typeof input.context==="object"?input.context:{};
 const context={level:String(raw.level||"school").slice(0,40),board:String(raw.board||"").slice(0,80),classLevel:String(raw.classLevel||"").slice(0,40),stream:String(raw.stream||"").slice(0,60),exam:String(raw.exam||"").slice(0,80),depth:String(raw.depth||"detailed").slice(0,30)};
 const {data:usage,error:usageError}=await db.rpc("consume_ai_generation_credit",{p_user_id:user.id});if(usageError)return respond({error:"Could not check daily AI limit."},500);
 if(Number(usage)>8)return respond({error:"Daily AI generation limit reached. Try again tomorrow."},429);
 const prompt="You are Edunime, a careful educational tutor. Create original study material for this learner. Context: "+JSON.stringify(context)+". Exact topic: "+subject+". Match the learner level. Do not invent official syllabus claims or claim to quote textbooks. Flag uncertain syllabus coverage. Return JSON only with keys title, intro, notes (array of {heading,body}), keyPoints (array of strings), flashcards (array of {q,a}), quiz (array of {q,options,answer,explanation}), studyTips (array of strings). Provide 6-8 substantial notes, 6-8 key points, 6-8 flashcards and 5 MCQs. Include correct worked examples and reasoning.";
 const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(apiKey),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:0.3,maxOutputTokens:9000}})});
 if(!response.ok){console.error("Gemini provider error",response.status,(await response.text()).slice(0,500));return respond({error:"AI provider failed. Check server API key and quota."},502)}
 const result=await response.json();const text=result.candidates?.[0]?.content?.parts?.map((p:any)=>p.text||"").join("").trim();if(!text)return respond({error:"AI provider returned no material."},502);
 let materials:any;try{materials=JSON.parse(text.replace(/^\uFEFF/,"").replace(/^\s*```(?:json)?/i,"").replace(/```\s*$/,""))}catch{return respond({error:"AI response was not valid JSON. Please retry."},502)}
 for(const key of ["notes","keyPoints","flashcards","quiz","studyTips"])if(!Array.isArray(materials[key]))materials[key]=[];
 return respond({materials,remaining_today:Math.max(0,8-Number(usage))});
});