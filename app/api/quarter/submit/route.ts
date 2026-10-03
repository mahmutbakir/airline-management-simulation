import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
import {calculateQuarter} from '@/lib/simulation/engine';
import type {GameState} from '@/lib/simulation/types';

export async function POST(req:Request){
 const s=await createClient();
 const {data:{user}}=await s.auth.getUser();

 if(!user)
  return NextResponse.json({error:'Unauthorized'},{status:401});

 const body=await req.json();
 const {gameId,mode,journal}=body;

 if(!gameId||!['practice','assessment'].includes(mode))
  return NextResponse.json({error:'Invalid request'},{status:400});

 const {data:game,error:loadError}=await s
  .from('games')
  .select('*')
  .eq('id',gameId)
  .eq('user_id',user.id)
  .eq('mode',mode)
  .single();

 if(loadError||!game)
  return NextResponse.json({error:'Game not found'},{status:404});

 if(game.status==='completed'||game.status==='bankrupt')
  return NextResponse.json({error:'Game is already finished'},{status:409});

 const incoming=body.state as GameState;

 if(!incoming)
  return NextResponse.json({error:'Missing game state'},{status:400});

 if(incoming.quarter!==game.current_quarter)
  return NextResponse.json({error:'Quarter mismatch or stale game state'},{status:409});

 if(
  mode==='assessment' &&
  (!journal?.mainDecision?.trim()||!journal?.reflection?.trim())
 ){
  return NextResponse.json(
   {error:'Decision Journal is required in Assessment Mode'},
   {status:400}
  );
 }

 /*
  * Practice Mode:
  * preserve the existing learning-mode behaviour.
  *
  * Assessment Mode:
  * decisions come from the client, but simulation history,
  * financial state and progression come from the stored server state.
  */
 let submitted:GameState;

 if(mode==='assessment'){
  const stored=(game.state||{}) as Partial<GameState>;

  submitted={
   ...incoming,

   // Server-authoritative progression and financial state
   quarter:game.current_quarter,
   cash:stored.cash ?? 50_000_000,
   brandScore:stored.brandScore ?? 50,
   customerScore:stored.customerScore ?? 70,
   emergencyFinancingCount:
    game.emergency_financing_count ??
    stored.emergencyFinancingCount ??
    0,

   // Client cannot rewrite Assessment history.
   results:stored.results ?? [],
   journals:stored.journals ?? [],
   finalScore:stored.finalScore,
   eventOrder:stored.eventOrder
  };
 }else{
  submitted=incoming;
 }

 // User decisions are inputs; outcomes are always recomputed on the server.
 let result;
 try{
  result=calculateQuarter(submitted);
 }catch(e:any){
  return NextResponse.json(
   {error:e?.message||'Quarter calculation failed'},
   {status:400}
  );
 }

 const nextQuarter=Math.min(8,submitted.quarter+1);
 const results=[...(submitted.results||[]),result];

 const journals=journal?.mainDecision?.trim()
  ?[
    ...(submitted.journals||[]),
    {
     quarter:submitted.quarter,
     mainDecision:journal.mainDecision.trim(),
     reflection:(journal.reflection||'').trim()
    }
   ]
  :(submitted.journals||[]);

 const emergencyCount=
  (submitted.emergencyFinancingCount||0)+
  (result.emergencyFinancingUsed?1:0);

 const finalScore=
  submitted.quarter===8
   ?results.reduce((a:any,r:any)=>a+r.finalQuarterScore,0)/results.length
   :undefined;

 const nextState:GameState={
  ...submitted,
  quarter:nextQuarter,
  cash:result.cash,
  customerScore:result.customerScore,
  brandScore:result.brandScore,
  results,
  journals,
  emergencyFinancingCount:emergencyCount,
  finalScore
 };

 
 /*
  * Assessment submissions are permanently recorded through
  * the database RPC before the game advances.
  */
 if(mode==='assessment'){
  const {error}=await s.rpc('submit_assessment_quarter',{
   p_game_id:gameId,
   p_quarter:submitted.quarter,
   p_decisions:submitted,
   p_results:result,
   p_journal:{
    main_decision:journal.mainDecision.trim(),
    reflection:journal.reflection.trim()
   }
  });

  if(error)
   return NextResponse.json({error:error.message},{status:400});
 }
 /*
  * Second insolvency ends the simulation.
  */
 if(result.cash<0&&emergencyCount>=1){
  const {error}=await s
   .from('games')
   .update({
    state:nextState,
    status:'bankrupt',
    final_score:finalScore??null,
    emergency_financing_count:emergencyCount,
    updated_at:new Date().toISOString()
   })
   .eq('id',gameId)
   .eq('user_id',user.id)
   .eq('mode',mode);

  return NextResponse.json(
   error
    ?{error:error.message}
    :{result,state:nextState,status:'bankrupt'},
   {status:error?400:200}
  );
 }

 const status=submitted.quarter===8?'completed':'active';

 const {error:updateError}=await s
  .from('games')
  .update({
   state:nextState,
   current_quarter:nextQuarter,
   status,
   final_score:finalScore??null,
   emergency_financing_count:emergencyCount,
   completed_at:
    submitted.quarter===8
     ?new Date().toISOString()
     :null,
   updated_at:new Date().toISOString()
  })
  .eq('id',gameId)
  .eq('user_id',user.id)
  .eq('mode',mode);

 if(updateError)
  return NextResponse.json({error:updateError.message},{status:400});

 return NextResponse.json({
  result,
  state:nextState,
  status
 });
}