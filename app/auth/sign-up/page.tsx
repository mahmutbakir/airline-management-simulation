"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function SignUp(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [msg,setMsg]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault(); const s=createClient(); const {error}=await s.auth.signUp({email,password}); setMsg(error?error.message:"Account created. Check your email if confirmation is enabled.");}
 return <main className="shell"><form className="card stack" onSubmit={submit}><h1>Create student account</h1><p className="muted">All accounts other than the designated instructor email are student accounts.</p><label>Email</label><input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><input className="input" type="password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn">Create account</button>{msg&&<p>{msg}</p>}</form></main>
}