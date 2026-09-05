import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import GameClient from "@/components/GameClient";
import type { GameMode } from "@/lib/simulation/types";

export default async function GamePage({searchParams}:{searchParams:Promise<{mode?:string;new?:string}>}){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/auth/login");
  const params=await searchParams;
  const mode:GameMode=params.mode==="assessment"?"assessment":"practice";
  const forceNewPractice=mode==="practice" && params.new==="1";
  return <GameClient mode={mode} forceNewPractice={forceNewPractice}/>;
}