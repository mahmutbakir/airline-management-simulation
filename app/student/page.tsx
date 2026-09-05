import SignOutButton from "@/components/SignOutButton";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect } from "next/navigation";

function formatQuarter(q:number){ return `Q${Math.min(8,Math.max(1,q))} / 8`; }

export default async function Student(){
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/auth/login");
  if(isInstructor(user.email))redirect("/instructor");

  const {data:games}=await s
    .from("games")
    .select("id,mode,airline_name,current_quarter,status,updated_at,final_score")
    .order("updated_at",{ascending:false});

  const all=games??[];
  const practice=all.find(g=>g.mode==="practice");
  const assessment=all.find(g=>g.mode==="assessment");

  const assessmentStarted=!!assessment;
  const assessmentCompleted=assessment?.status==="completed" || assessment?.status==="bankrupt";

  return <main className="shell studentHome">
    <header className="studentWelcome dashboardHeader">
      <div>
        <span className="eyebrow">AIRLINE MANAGEMENT SIMULATION</span>
        <h1>Welcome back</h1>
        <p className="muted">{user.email}</p>
      </div>
      <SignOutButton />
    </header>

    <section className="modeGrid">
      <article className="modeCard practiceCard">
        <div className="modeIcon">P</div>
        <div className="modeTitle">
          <span className="modeLabel">LEARNING MODE</span>
          <h2>Practice</h2>
          <p>Experiment freely before your assessed attempt. Practice is designed for learning, testing ideas, and understanding the simulation.</p>
        </div>

        <div className="modeFeatureList">
          <div><b>✓ Repeatable</b><span>You may practise as many times as needed.</span></div>
          <div><b>✓ Decision Journal optional</b><span>You can skip reflection entries while learning.</span></div>
          <div><b>✓ Not graded</b><span>Practice results are not used for Assessment.</span></div>
          <div><b>✓ Cloud saved</b><span>You can close the browser and continue later.</span></div>
        </div>

        {practice ? <div className="saveSummary">
          <span className="statusDot"></span>
          <div><b>{practice.status==="completed"?"Previous Practice Completed":"Practice save available"}</b>
          <small>{practice.airline_name||"Unnamed airline"} · {formatQuarter(practice.current_quarter)}</small></div>
        </div> : <div className="saveSummary neutral"><div><b>No Practice save yet</b><small>Start here if you want to learn the interface first.</small></div></div>}

        <Link className="btn modeBtn practiceBtn" href="/game?mode=practice">
          {practice && practice.status!=="completed" ? "Continue Practice →" : "Open Practice →"}
        </Link>
      </article>

      <article className="modeCard assessmentCard">
        <div className="modeIcon assessmentIcon">A</div>
        <div className="modeTitle">
          <span className="modeLabel assessmentLabel">ASSESSED ATTEMPT</span>
          <h2>Assessment</h2>
          <p>This is your official assessed airline-management simulation. Your decisions, results, active play time, and Decision Journal are recorded for evaluation.</p>
        </div>

        <div className="modeFeatureList">
          <div><b>⚠ One attempt only</b><span>Once you begin Assessment, you cannot create a second Assessment game.</span></div>
          <div><b>⚠ Submitted quarters are locked</b><span>You cannot return to change a completed quarter.</span></div>
          <div><b>✓ Decision Journal required</b><span>Reflection entries are part of the assessed simulation.</span></div>
          <div><b>✓ Instructor visible</b><span>Your Assessment progress and final performance are available to the instructor.</span></div>
        </div>

        {!assessmentStarted && <div className="assessmentWarning">
          <b>Before you begin</b>
          <p>Use Practice Mode first if you are not yet familiar with fleet, route, pricing, and Operations decisions.</p>
        </div>}

        {assessmentStarted && !assessmentCompleted && <div className="saveSummary assessmentSave">
          <span className="statusDot"></span>
          <div><b>Assessment in progress</b>
          <small>{assessment?.airline_name||"Setup not completed"} · {formatQuarter(assessment!.current_quarter)}</small></div>
        </div>}

        {assessmentCompleted && <div className="saveSummary completedSave">
          <div><b>Assessment completed</b>
          <small>{assessment?.airline_name||"Airline"}{assessment?.final_score!=null?` · Final score ${Number(assessment.final_score).toFixed(1)}`:""}</small></div>
        </div>}

        {assessmentCompleted ? (
          <a className="btn modeBtn assessmentBtn disabledVisual" aria-disabled="true">Assessment Completed</a>
        ) : (
          <Link className="btn modeBtn assessmentBtn" href="/game?mode=assessment">
            {assessmentStarted ? "Continue Assessment →" : "Begin One-Time Assessment →"}
          </Link>
        )}
      </article>
    </section>

    <section className="studentNote card">
      <b>Practice and Assessment are separate.</b>
      <p className="muted">Decisions made in Practice do not transfer into your Assessment airline. Use Practice to learn, then begin Assessment only when you are ready.</p>
    </section>
  </main>;
}