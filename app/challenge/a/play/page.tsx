import { redirect } from "next/navigation";
import { isInstructor } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import CaseAWorkspace from "./CaseAWorkspace";

export default async function CaseAPlayPage(){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/auth/login");
  if(isInstructor(user.email))redirect("/instructor");
  return <CaseAWorkspace/>;
}
