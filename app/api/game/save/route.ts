import {createClient} from '@/lib/supabase/server';
import {NextResponse} from 'next/server';
import type {GameState} from '@/lib/simulation/types';

export async function POST(req:Request){
 const s=await createClient();
 const {data:{user}}=await s.auth.getUser();

 if(!user)
  return NextResponse.json({error:'Unauthorized'},{status:401});

 const body=await req.json();

 if(!['practice','assessment'].includes(body.mode))
  return NextResponse.json({error:'Invalid mode'},{status:400});

 if(!body.id)
  return NextResponse.json({error:'Game id is required'},{status:400});

 /*
  * Practice Mode is intentionally permissive.
  * It is a learning environment and the complete client state is autosaved.
  */
 if(body.mode==='practice'){
  const allowed={
   mode:'practice',
   airline_name:body.airline_name||null,
   business_model:body.business_model||null,
   base:body.base||null,
   current_quarter:body.current_quarter||1,
   status:body.status||'setup',
   state:body.state||{},
   updated_at:new Date().toISOString()
  };

  const {data,error}=await s
   .from('games')
   .update(allowed)
   .eq('id',body.id)
   .eq('user_id',user.id)
   .eq('mode','practice')
   .select()
   .single();

  return NextResponse.json(
   error?{error:error.message}:{game:data},
   {status:error?400:200}
  );
 }

 /*
  * Assessment Mode:
  * client decisions may be autosaved, but authoritative simulation
  * history and financial state must never be overwritten by the client.
  */
 const {data:game,error:loadError}=await s
  .from('games')
  .select('*')
  .eq('id',body.id)
  .eq('user_id',user.id)
  .eq('mode','assessment')
  .single();

 if(loadError||!game)
  return NextResponse.json({error:'Assessment game not found'},{status:404});

 if(game.status==='completed'||game.status==='bankrupt')
  return NextResponse.json({error:'Assessment is already finished'},{status:409});

 const stored=(game.state||{}) as Partial<GameState>;
 const incoming=(body.state||{}) as Partial<GameState>;

 const protectedState:GameState={
  ...(incoming as GameState),

  // Server-authoritative fields
  quarter:game.current_quarter,
  cash:stored.cash ?? 50_000_000,
  brandScore:stored.brandScore ?? 50,
  customerScore:stored.customerScore ?? 70,
  emergencyFinancingCount:game.emergency_financing_count ?? stored.emergencyFinancingCount ?? 0,
  results:stored.results ?? [],
  journals:stored.journals ?? [],
  finalScore:stored.finalScore,
  eventOrder:stored.eventOrder
 };

 const setupComplete=protectedState.setupComplete===true;

 const allowed={
  airline_name:protectedState.airlineName||null,
  business_model:protectedState.businessModel||null,
  base:protectedState.base||null,

  // Assessment progression is controlled by the server.
  current_quarter:game.current_quarter,
  status:game.status==='setup'&&setupComplete?'active':game.status,

  state:protectedState,
  updated_at:new Date().toISOString()
 };

 const {data,error}=await s
  .from('games')
  .update(allowed)
  .eq('id',body.id)
  .eq('user_id',user.id)
  .eq('mode','assessment')
  .select()
  .single();

 return NextResponse.json(
  error?{error:error.message}:{game:data},
  {status:error?400:200}
 );
}