interface JourneyStep {
  from: string;
  to: string;
  count: number;
}

interface Journey {
  path: string[];
  count: number;
  users: Set<string>;
}

export function analyzeUserJourneys(events: Array<{ 
  session_id: string; 
  page_path: string; 
  created_at: string;
  user_id: string | null;
}>): { journeys: Journey[]; transitions: JourneyStep[] } {
  // Sort events by session and timestamp
  const sessionEvents = new Map<string, typeof events>();
  
  events.forEach(event => {
    if (!sessionEvents.has(event.session_id)) {
      sessionEvents.set(event.session_id, []);
    }
    sessionEvents.get(event.session_id)!.push(event);
  });

  // Sort each session by timestamp
  sessionEvents.forEach((events, sessionId) => {
    events.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  });

  // Build transitions map
  const transitionsMap = new Map<string, { count: number; users: Set<string> }>();
  
  sessionEvents.forEach((events) => {
    for (let i = 0; i < events.length - 1; i++) {
      const from = events[i].page_path;
      const to = events[i + 1].page_path;
      const key = `${from} → ${to}`;
      
      if (!transitionsMap.has(key)) {
        transitionsMap.set(key, { count: 0, users: new Set() });
      }
      
      const transition = transitionsMap.get(key)!;
      transition.count++;
      if (events[i].user_id) {
        transition.users.add(events[i].user_id);
      }
    }
  });

  // Convert to array and sort by count
  const transitions: JourneyStep[] = Array.from(transitionsMap.entries())
    .map(([key, data]) => {
      const [from, to] = key.split(' → ');
      return {
        from,
        to,
        count: data.count,
      };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 15); // Top 15 transitions

  // Build complete journeys (sequences of 3+ pages)
  const journeysMap = new Map<string, { count: number; users: Set<string> }>();
  
  sessionEvents.forEach((events) => {
    if (events.length >= 3) {
      // Create journey from first 3-5 pages
      const maxLength = Math.min(5, events.length);
      for (let length = 3; length <= maxLength; length++) {
        const path = events.slice(0, length).map(e => e.page_path);
        const key = path.join(' → ');
        
        if (!journeysMap.has(key)) {
          journeysMap.set(key, { count: 0, users: new Set() });
        }
        
        const journey = journeysMap.get(key)!;
        journey.count++;
        const userId = events[0].user_id;
        if (userId) {
          journey.users.add(userId);
        }
      }
    }
  });

  // Convert to array and sort by count
  const journeys: Journey[] = Array.from(journeysMap.entries())
    .map(([key, data]) => ({
      path: key.split(' → '),
      count: data.count,
      users: data.users,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10); // Top 10 journeys

  return { journeys, transitions };
}
