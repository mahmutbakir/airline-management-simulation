import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function POST(req:Request){
  const s=await createClient();
  await s.auth.signOut();
  const url=new URL("/",req.url);
  return NextResponse.redirect(url,{status:303});
}

export async function GET(req:Request){
  const s=await createClient();
  await s.auth.signOut();
  const url=new URL("/",req.url);
  return NextResponse.redirect(url,{status:303});
}
