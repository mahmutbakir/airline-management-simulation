import Link from "next/link";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";
import { isInstructor } from "@/lib/auth";
import { CHALLENGE_CASES } from "@/lib/challenge/cases";
import { CHALLENGE_MASTER } from "@/lib/challenge/master";
import { createClient } from "@/lib/supabase/server";

export default async function ChallengeHome(){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/auth/login");
  if(isInstructor(user.email))redirect("/instructor");

  return <main className="shell challengeHome">
    <header className="dashboardHeader challengeHeader">
      <div>
        <span className="eyebrow">AIRLINE MANAGEMENT SIMULATION</span>
        <h1>Challenge Training</h1>
        <p className="lead">Choose a structured management case and apply your airline strategy across successive quarters.</p>
      </div>
      <div className="challengeHeaderActions"><Link className="btn alt" href="/student">← Student Dashboard</Link><SignOutButton /></div>
    </header>

    <section className="challengeIntro card">
      <div><span className="stepTag">ADVANCED CASE-BASED TRAINING · v{CHALLENGE_MASTER.productVersion}</span><h2>Learn → Grow → Compete → Recover</h2></div>
      <p>Four frozen management cases use the Challenge engine while Practice and Assessment remain separate. Decisions become progressively more demanding from airline economics to turnaround management.</p>
    </section>

    <section className="challengeMasterBar" aria-label="Challenge training status">
      <div><small>Engine</small><b>v{CHALLENGE_MASTER.engineVersion}</b></div>
      <div><small>Cases</small><b>A–D Final Frozen</b></div>
      <div><small>Architecture</small><b>One Engine · Different Conditions</b></div>
      <div><small>Protected</small><b>Practice + Assessment</b></div>
    </section>

    <section className="challengePath card">
      <div className="pathHead"><div><span className="stepTag">TRAINING PATH</span><h2>Four cases, one progression</h2></div><p>Each workspace is playable independently. The sequence shows the intended learning progression.</p></div>
      <div className="pathSteps">{CHALLENGE_CASES.map((item,i)=><div className="pathStep" key={item.id}><span>{i+1}</span><div><small>CASE {item.id} · {item.subtitle}</small><b>{item.title}</b><em>{item.base.split(" · ")[0]} · {item.quarters}Q</em></div><strong>FROZEN</strong></div>)}</div>
    </section>

    <section className="caseGrid">
      {CHALLENGE_CASES.map((item)=><article className={`caseCard case${item.id}`} key={item.id}>
        <div className="caseTop"><div className="caseLetter">{item.id}</div><div><span className="caseStage">{item.subtitle}</span><h2>Case {item.id}</h2></div><span className="frozenBadge">FINAL FROZEN</span></div>
        <h3>{item.title}</h3>
        <p className="caseDescription">{item.description}</p>
        <div className="caseFacts">
          <div><small>Base</small><b>{item.base}</b></div>
          <div><small>Duration</small><b>{item.quarters} quarters</b></div>
          <div><small>Primary focus</small><b>{item.focus}</b></div>
          <div><small>Competition</small><b>{item.competition}</b></div>
        </div>
        <Link className="btn challengeCaseBtn" href={`/challenge/${item.id.toLowerCase()}`}>View Case {item.id} →</Link>
      </article>)}
    </section>
  </main>;
}
