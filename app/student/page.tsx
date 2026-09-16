import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { isInstructor } from "@/lib/auth";
import { redirect } from "next/navigation";
import SignOutButton from "@/components/SignOutButton";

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
  const practices=all.filter(g=>g.mode==="practice");
  const activePractice=practices.find(g=>g.status==="setup" || g.status==="active");
  const latestCompletedPractice=practices.find(g=>g.status==="completed" || g.status==="bankrupt");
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
          <div><b>✓ Unlimited attempts</b><span>You may start a new Practice airline whenever you finish a previous run.</span></div>
          <div><b>✓ Decision Journal optional</b><span>You can skip reflection entries while learning.</span></div>
          <div><b>✓ Not graded</b><span>Practice results are not used for Assessment.</span></div>
          <div><b>✓ Cloud saved</b><span>An unfinished Practice game can be closed and resumed later.</span></div>
        </div>

        {activePractice ? <div className="saveSummary">
          <span className="statusDot"></span>
          <div><b>Practice in progress</b><small>{activePractice.airline_name||"Unnamed airline"} · {formatQuarter(activePractice.current_quarter)}</small></div>
        </div> : latestCompletedPractice ? <div className="saveSummary neutral">
          <div><b>Previous Practice completed</b><small>{latestCompletedPractice.airline_name||"Practice airline"}{latestCompletedPractice.final_score!=null?` · Final score ${Number(latestCompletedPractice.final_score).toFixed(1)}`:""}</small></div>
        </div> : <div className="saveSummary neutral">
          <div><b>No Practice game yet</b><small>Start here if you want to learn the interface first.</small></div>
        </div>}

        <div className="practiceActions">
          {activePractice ? (
            <Link className="btn modeBtn practiceBtn" href="/game?mode=practice">Continue Practice →</Link>
          ) : (
            <Link className="btn modeBtn practiceBtn" href="/game?mode=practice&new=1">Start New Practice →</Link>
          )}
          {latestCompletedPractice && <a className="btn alt modeBtn" href={`/api/report/final?game=${latestCompletedPractice.id}`} target="_blank">View Latest Practice Report</a>}
        </div>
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
          <div><b>Assessment in progress</b><small>{assessment?.airline_name||"Setup not completed"} · {formatQuarter(assessment!.current_quarter)}</small></div>
        </div>}

        {assessmentCompleted && <div className="saveSummary completedSave">
          <div><b>Assessment completed</b><small>{assessment?.airline_name||"Airline"}{assessment?.final_score!=null?` · Final score ${Number(assessment.final_score).toFixed(1)}`:""}</small></div>
        </div>}

        {assessmentCompleted ? (
          <a className="btn modeBtn assessmentBtn disabledVisual" aria-disabled="true">Assessment Completed</a>
        ) : (
          <Link className="btn modeBtn assessmentBtn" href="/game?mode=assessment">
            {assessmentStarted ? "Continue Assessment →" : "Begin One-Time Assessment →"}
          </Link>
        )}
      </article>

      <article className="modeCard challengeCard">
        <div className="modeIcon challengeIcon">C</div>
        <div className="modeTitle">
          <span className="modeLabel challengeLabel">ADVANCED TRAINING</span>
          <h2>Challenge</h2>
          <p>Train with four structured airline-management cases. Each case focuses on a different strategic problem and uses the dedicated Challenge simulation environment.</p>
        </div>

        <div className="modeFeatureList">
          <div><b>✓ Four progressive cases</b><span>Work through Cases A–D, from airline economics to competitive strategy and turnaround management.</span></div>
          <div><b>✓ Case-based decisions</b><span>Each case provides its own starting conditions, objectives, market environment, and management problem.</span></div>
          <div><b>✓ Advanced training</b><span>Analyse the business case, make decisions, run the quarter, and diagnose the results.</span></div>
          <div><b>✓ Separate module</b><span>Challenge runs independently from your Practice and Assessment games.</span></div>
        </div>

        <div className="saveSummary challengeSave">
          <div><b>Challenge Training</b><small>Cases A–D · Select a case to begin.</small></div>
        </div>

        <Link className="btn modeBtn challengeBtn" href="/challenge">Enter Challenge →</Link>
      </article>
    </section>

    <section className="studentNote card">
      <b>Practice and Assessment are separate.</b>
      <p className="muted">Practice can be repeated. Assessment can be taken only once. Decisions and results from Practice never transfer into Assessment.</p>
    </section>
  </main>;
}