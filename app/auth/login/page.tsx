"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login(){
 const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [msg,setMsg]=useState("");
 async function submit(e:React.FormEvent){e.preventDefault(); const s=createClient(); const {error}=await s.auth.signInWithPassword({email,password}); if(error)setMsg(error.message); else location.href="/";}
 return <main className="shell"><form className="card stack" onSubmit={submit}><h1>Sign in</h1><label>Email</label><input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/><label>Password</label><input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/><button className="btn">Sign in</button>{msg&&<p>{msg}</p>}</form></main>
}