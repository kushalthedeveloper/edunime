import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const respond=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:cors});
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,{auth:{persistSession:false,autoRefreshToken:false}});
Deno.serve(async req=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return respond({error:"Method not allowed"},405);
 const token=req.headers.get("Authorization")?.replace(/^Bearer\s+/i,"");if(!token)return respond({error:"Sign in first."},401);
 const {data:{user},error:authError}=await db.auth.getUser(token);if(authError||!user)return respond({error:"Invalid session."},401);
 let body:any;try{body=await req.json()}catch{return respond({error:"Invalid JSON."},400)}
 const id=String(body.question_id||"");if(!/^[0-9a-f-]{36}$/i.test(id))return respond({error:"Invalid question ID."},400);
 const {data:q,error}=await db.from("practice_questions").select("id,marks").eq("id",id).eq("verification_status","published").maybeSingle();if(error||!q)return respond({error:"Question not found."},404);
 const {data:key,error:keyError}=await db.from("practice_answer_keys").select("answer,explanation").eq("question_id",id).maybeSingle();if(keyError||!key)return respond({error:"Answer key unavailable."},503);
 const submitted=body.answer??null,expected=key.answer??null;const correct=typeof submitted==="string"&&typeof expected==="string"?submitted.trim().toLocaleLowerCase()===expected.trim().toLocaleLowerCase():JSON.stringify(submitted)===JSON.stringify(expected);const marks=correct?Number(q.marks||1):0;
 const {error:saveError}=await db.from("practice_attempts").insert({user_id:user.id,question_id:id,submitted_answer:body.answer??null,is_correct:correct,marks_awarded:marks});if(saveError)return respond({error:"Could not save attempt."},500);
 return respond({correct,marks_awarded:marks,explanation:key.explanation||"",message:correct?"Correct answer.":"Review the explanation and try again."});
});