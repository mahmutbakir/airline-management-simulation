import {NextResponse} from 'next/server';
export async function POST(){return NextResponse.json({error:'Use /api/quarter/submit. Assessment results are calculated server-side.'},{status:410})}
