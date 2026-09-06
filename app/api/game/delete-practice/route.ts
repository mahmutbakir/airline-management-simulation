import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req:Request){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)return NextResponse.json({error:"Unauthorized"},{status:401});

  const {gameId}=await req.json();
  if(!gameId)return NextResponse.json({error:"Missing game ID"},{status:400});

  const {data:game}=await s.from("games")
    .select("id,user_id,mode")
    .eq("id",gameId)
    .eq("user_id",user.id)
    .single();

  if(!game || game.mode!=="practice")
    return NextResponse.json({error:"Practice game not found"},{status:404});

  const {error}=await s.from("games").delete().eq("id",gameId).eq("user_id",user.id).eq("mode","practice");
  return NextResponse.json(error?{error:error.message}:{ok:true},{status:error?400:200});
}
