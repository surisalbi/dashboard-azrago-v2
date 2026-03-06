// app/api/realtime/publish/route.ts

import { NextResponse } from 'next/server';
import { pusherServer } from '@/utils/pusher';

export async function POST(req: Request) {
  try {
    const { channel, event, data } = await req.json();

    await pusherServer.trigger(channel, event, data);

    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to publish' }, { status: 500 });
  }
}
