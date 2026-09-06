import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { initialGameState } from "@/lib/simulation/types";
import { createPracticeEventOrder } from "@/lib/simulation/events";

export async function POST(req:Request){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});

  const body=await req.json();
  const mode=body.mode;
  const forceNewPractice=body.forceNewPractice===true;

  if(mode!=="practice" && mode!=="assessment")
    return NextResponse.json({error:"Invalid mode"},{status:400});

  if(mode==="assessment"){
    const {data:existing}=await s.from("games")
      .select("id,status,current_quarter")
      .eq("user_id",user.id)
      .eq("mode","assessment")
      .maybeSingle();

    if(existing){
      return NextResponse.json({
        error:"An Assessment game already exists for this account. Assessment can only be taken once.",
        existing
      },{status:409});
    }
  }

  if(mode==="practice" && !forceNewPractice){
    const {data:existingPractice}=await s.from("games")
      .select("*")
      .eq("user_id",user.id)
      .eq("mode","practice")
      .in("status",["setup","active"])
      .order("updated_at",{ascending:false})
      .limit(1)
      .maybeSingle();
    if(existingPractice)return NextResponse.json({game:existingPractice});
  }

  const {data,error}=await s.from("games").insert({
    user_id:user.id,
    mode,
    current_quarter:1,
    status:"setup",
    state:{...initialGameState,eventOrder:mode==="practice"?createPracticeEventOrder():undefined},
    simulation_version:"10.0" 
  }).select().single();

  return NextResponse.json(error?{error:error.message}:{game:data},{status:error?400:200});
}