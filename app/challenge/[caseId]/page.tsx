import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";
import { isInstructor } from "@/lib/auth";
import { getChallengeCase } from "@/lib/challenge/cases";
import { CHALLENGE_MASTER } from "@/lib/challenge/master";
import { createClient } from "@/lib/supabase/server";

export default async function ChallengeCasePage({params}:{params:Promise<{caseId:string}>}){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/auth/login");
  if(isInstructor(user.email))redirect("/instructor");
  const {caseId}=await params;
  const item=getChallengeCase(caseId);
  if(!item)notFound();

  return <main className="shell challengeBriefPage">
    <header className="dashboardHeader challengeHeader">
      <div><span className="eyebrow">CHALLENGE TRAINING · CASE {item.id} · FINAL FROZEN</span><h1>{item.title}</h1><p className="lead">{item.description}</p></div>
      <div className="challengeHeaderActions"><Link className="btn alt" href="/challenge">← Cases</Link><SignOutButton /></div>
    </header>

    <section className="briefHero card">
      <div className="briefIdentity"><div className="caseLetter large">{item.id}</div><div><span className="caseStage">{item.subtitle}</span><h2>Management Brief</h2><p>{item.focus}</p></div></div>
      <div className="briefFacts">
        <div><small>Base</small><strong>{item.base}</strong></div>
        <div><small>Simulation</small><strong>{item.quarters} quarters</strong></div>
        <div><small>Competition</small><strong>{item.competition}</strong></div>
        <div><small>Business model</small><strong>{item.businessModel}</strong></div>
        <div><small>Engine / Scenario</small><strong>v{CHALLENGE_MASTER.engineVersion} / v{CHALLENGE_MASTER.scenarioVersion}</strong></div>
      </div>
    </section>

    <div className="briefColumns">
      <section className="card"><span className="stepTag">YOUR MANAGEMENT CHALLENGE</span><h2>What you are managing</h2><p>{item.description}</p><div className="briefPrinciple"><b>Do not optimise a single metric.</b><span>Read the market, make a coherent set of decisions, run the quarter, and diagnose the financial and operational consequences.</span></div></section>
      <section className="card"><span className="stepTag">LEARNING FOCUS</span><h2>What this case develops</h2><ul className="learningList">{item.learning.map(x=><li key={x}>{x}</li>)}</ul></section>
    </div>

    <section className="caseEntry card">
      <div><b>Case {item.id} briefing ready</b><p className="muted">The playable Challenge workspace will continue from this frozen case definition. It does not use the Practice or Assessment game route.</p></div>
      {item.id==="A"?<Link className="btn bigBtn challengeBtn" href="/challenge/a/play">Enter Case Workspace →</Link>:item.id==="B"?<Link className="btn bigBtn challengeBtn" href="/challenge/b/play">Enter Case Workspace →</Link>:item.id==="C"?<Link className="btn bigBtn challengeBtn" href="/challenge/c/play">Enter Case Workspace →</Link>:item.id==="D"?<Link className="btn bigBtn challengeBtn" href="/challenge/d/play">Enter Case Workspace →</Link>:<button className="btn bigBtn" disabled>Enter Case Workspace →</button>}
    </section>
  </main>;
}
