interface FunnelStage {
  name: string;
  pagePatterns: string[];
  elementIds?: string[];
}

interface FunnelResult {
  stage: string;
  users: number;
  dropoffCount: number;
  dropoffRate: number;
  conversionRate: number;
}

const SUBSCRIPTION_FUNNEL: FunnelStage[] = [
  {
    name: "Landing",
    pagePatterns: ["/", "/programs", "/resources", "/about"]
  },
  {
    name: "Sign Up View",
    pagePatterns: ["/auth", "/signup"]
  },
  {
    name: "Dashboard",
    pagePatterns: ["/dashboard"]
  },
  {
    name: "Subscription View",
    pagePatterns: ["/subscription"]
  },
  {
    name: "Payment",
    pagePatterns: ["/payment-callback"],
    elementIds: ["purpl_checkout_submit", "omt_transfer_submit", "wish_transfer_submit"]
  }
];

export function analyzeFunnel(events: Array<{
  user_id: string | null;
  session_id: string;
  page_path: string;
  element_id?: string | null;
  event_type: string;
  created_at: string;
}>): FunnelResult[] {
  // Group events by user (use session_id if no user_id)
  const userJourneys = new Map<string, typeof events>();
  
  events.forEach(event => {
    const userId = event.user_id || event.session_id;
    if (!userJourneys.has(userId)) {
      userJourneys.set(userId, []);
    }
    userJourneys.get(userId)!.push(event);
  });

  // Sort each user's journey by timestamp
  userJourneys.forEach((events) => {
    events.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  });

  // Track which users reached each stage
  const stageUsers = SUBSCRIPTION_FUNNEL.map(() => new Set<string>());

  userJourneys.forEach((events, userId) => {
    SUBSCRIPTION_FUNNEL.forEach((stage, stageIndex) => {
      const reachedStage = events.some(event => {
        // Check if page matches
        const pageMatches = stage.pagePatterns.some(pattern => 
          event.page_path === pattern || event.page_path.startsWith(pattern)
        );

        // If this stage requires specific element clicks, check those too
        if (stage.elementIds && stage.elementIds.length > 0) {
          const elementMatches = stage.elementIds.some(id => 
            event.element_id === id && event.event_type === "click"
          );
          return pageMatches && elementMatches;
        }

        return pageMatches;
      });

      if (reachedStage) {
        stageUsers[stageIndex].add(userId);
      }
    });
  });

  // Calculate funnel metrics
  const results: FunnelResult[] = [];
  const totalUsers = stageUsers[0]?.size || 0;

  SUBSCRIPTION_FUNNEL.forEach((stage, index) => {
    const usersAtStage = stageUsers[index]?.size || 0;
    const usersAtNextStage = index < stageUsers.length - 1 ? (stageUsers[index + 1]?.size || 0) : 0;
    const dropoffCount = usersAtStage - usersAtNextStage;
    const dropoffRate = usersAtStage > 0 ? (dropoffCount / usersAtStage) * 100 : 0;
    const conversionRate = totalUsers > 0 ? (usersAtStage / totalUsers) * 100 : 0;

    results.push({
      stage: stage.name,
      users: usersAtStage,
      dropoffCount,
      dropoffRate,
      conversionRate
    });
  });

  return results;
}

export function analyzeClickHeatmap(events: Array<{
  element_id: string | null;
  page_path: string;
  user_id: string | null;
  event_type: string;
}>): Map<string, { count: number; uniqueUsers: number; pages: Set<string> }> {
  const heatmapData = new Map<string, { count: number; users: Set<string>; pages: Set<string> }>();

  events
    .filter(e => e.event_type === "click" && e.element_id)
    .forEach(event => {
      const elementId = event.element_id!;
      
      if (!heatmapData.has(elementId)) {
        heatmapData.set(elementId, { 
          count: 0, 
          users: new Set(), 
          pages: new Set() 
        });
      }

      const data = heatmapData.get(elementId)!;
      data.count++;
      if (event.user_id) {
        data.users.add(event.user_id);
      }
      data.pages.add(event.page_path);
    });

  // Convert to final format
  const result = new Map<string, { count: number; uniqueUsers: number; pages: Set<string> }>();
  heatmapData.forEach((data, elementId) => {
    result.set(elementId, {
      count: data.count,
      uniqueUsers: data.users.size,
      pages: data.pages
    });
  });

  return result;
}
