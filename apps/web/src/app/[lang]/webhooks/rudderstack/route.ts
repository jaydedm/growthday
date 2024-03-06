/**
 * Receive web hook from rudderstack with event payload.
 */
export async function POST(request: Request) {
  const data = await request.json();
  let log: any = {
    anonymousId: data.anonymousId,
    userId: data.userId,
    type: data.type,
    sessionId: data.context.sessionId
  };
  if (data.type !== 'identify') {
    log.name = data.type === 'track' ? data.event : data.name;
  }
  console.log('event log: ', log);
  return Response.json({ message: 'Received' });
}
