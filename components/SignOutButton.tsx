"use client";
export default function SignOutButton(){
  async function signOut(){
    const r=await fetch("/auth/sign-out",{method:"POST"});
    if(r.redirected) window.location.href=r.url;
    else window.location.href="/";
  }
  return <button type="button" className="btn alt signOutBtn" onClick={signOut}>Sign out</button>;
}
