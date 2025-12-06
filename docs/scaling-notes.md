# Scaling Notes

This document outlines considerations and changes needed when scaling the code reviewer from prototype to production.

## Current Architecture Limits

| Component | Prototype Limit | What Happens After |
|-----------|-----------------|-------------------|
| Vercel | ~100K requests/day | Need to upgrade plan or optimize |
| Supabase Free | 500MB database, 2GB bandwidth | Upgrade to Pro ($25/mo) |
| OpenAI | Rate limits vary by tier | Implement caching, queuing |
| Monaco Editor | ~50K lines performant | Need virtualization |

## Scaling Phases

### Phase 1: Current (Prototype)
**Users:** 1-100  
**Cost:** ~$0/month (free tiers)

```
Vercel Free → Supabase Free → OpenAI Pay-as-you-go
```

### Phase 2: Early Traction
**Users:** 100-1,000  
**Cost:** ~$50-100/month

**Changes needed:**
- Upgrade Supabase to Pro ($25/mo)
- Add response caching (Vercel KV or Upstash Redis)
- Implement rate limiting per user

```
Vercel Pro → Supabase Pro → Upstash Redis → OpenAI
                                    ↓
                            Response caching
```

### Phase 3: Growth
**Users:** 1,000-10,000  
**Cost:** ~$200-500/month

**Changes needed:**
- Add user authentication (Supabase Auth or Clerk)
- Background job processing for large files
- CDN for static assets
- Database connection pooling

### Phase 4: Scale (Consider AWS)
**Users:** 10,000+  
**Cost:** $500+/month

**When to migrate to AWS:**
- Need fine-grained cost control
- Enterprise compliance requirements
- Complex async processing
- Global multi-region deployment

---

## Specific Scaling Strategies

### 1. AI Response Caching

**Problem:** Same code patterns get reviewed repeatedly, wasting API calls.

**Solution:** Cache common review patterns.

```typescript
// lib/ai/cache.ts
import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

export async function getCachedResponse(key: string) {
  return redis.get<string>(key);
}

export async function cacheResponse(key: string, response: string, ttl = 3600) {
  await redis.set(key, response, { ex: ttl });
}

// Generate cache key from code + question
function generateCacheKey(selectedCode: string, question: string): string {
  const hash = createHash('sha256')
    .update(selectedCode + question)
    .digest('hex')
    .slice(0, 16);
  return `review:${hash}`;
}
```

### 2. Rate Limiting

**Problem:** Users might spam AI requests.

**Solution:** Implement per-user rate limits.

```typescript
// middleware.ts
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
  analytics: true,
});

export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith('/api/ai')) {
    const ip = request.ip ?? '127.0.0.1';
    const { success, limit, reset, remaining } = await ratelimit.limit(ip);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests' },
        { status: 429, headers: { 'X-RateLimit-Limit': limit.toString() } }
      );
    }
  }
}
```

### 3. Large File Handling

**Problem:** Monaco struggles with files >50K lines.

**Solution:** Virtual scrolling + chunked processing.

```typescript
// For very large files, only send relevant context to AI
function extractRelevantContext(
  fullCode: string,
  selectionStart: number,
  selectionEnd: number,
  contextLines: number = 50
): string {
  const lines = fullCode.split('\n');
  const startContext = Math.max(0, selectionStart - contextLines);
  const endContext = Math.min(lines.length, selectionEnd + contextLines);
  
  return lines.slice(startContext, endContext).join('\n');
}
```

### 4. Background Processing

**Problem:** Some AI operations take too long for request timeout.

**Solution:** Use Vercel's background functions or queue system.

```typescript
// For long operations, return immediately and process async
// Option 1: Vercel Background Functions
export async function POST(request: NextRequest) {
  const { threadId, ...params } = await request.json();
  
  // Start background processing
  waitUntil(processReviewAsync(threadId, params));
  
  // Return immediately
  return NextResponse.json({ status: 'processing', threadId });
}

// Option 2: Use Supabase Edge Functions + Database triggers
// When a new message is inserted, trigger AI processing
```

### 5. Multi-Tenant Architecture

**Problem:** Need to support teams/organizations.

**Solution:** Add organization layer to schema.

```sql
-- Add organizations
CREATE TABLE organizations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add user-org relationship
CREATE TABLE org_members (
  org_id UUID REFERENCES organizations(id),
  user_id UUID REFERENCES auth.users(id),
  role TEXT DEFAULT 'member',
  PRIMARY KEY (org_id, user_id)
);

-- Modify code_files to be org-scoped
ALTER TABLE code_files ADD COLUMN org_id UUID REFERENCES organizations(id);

-- RLS policy for org access
CREATE POLICY "Users can access org files" ON code_files
  FOR ALL USING (
    org_id IN (
      SELECT org_id FROM org_members WHERE user_id = auth.uid()
    )
  );
```

### 6. Real-Time Collaboration

**Problem:** Multiple users reviewing same file.

**Solution:** Leverage Supabase Realtime + presence.

```typescript
// Real-time cursors and active threads
const channel = supabase.channel('file:' + fileId, {
  config: { presence: { key: oderId } },
});

channel
  .on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState();
    // Update UI with active users
  })
  .subscribe(async (status) => {
    if (status === 'SUBSCRIBED') {
      await channel.track({
        user: currentUser,
        cursor: { line: 10, column: 5 },
      });
    }
  });
```

---

## AWS Migration Path

If/when you need to move to AWS, here's the mapping:

| Current | AWS Equivalent |
|---------|---------------|
| Vercel | AWS Amplify or CloudFront + Lambda |
| Vercel Edge Functions | Lambda@Edge or CloudFront Functions |
| Supabase Postgres | Aurora Serverless v2 |
| Supabase Realtime | API Gateway WebSocket + DynamoDB |
| Supabase Auth | Cognito or keep Supabase Auth |
| Upstash Redis | ElastiCache or MemoryDB |

### Estimated AWS Costs at Scale

| Users | Monthly Cost |
|-------|-------------|
| 10K | ~$150-250 |
| 50K | ~$400-600 |
| 100K | ~$800-1200 |

**Note:** AWS can be more cost-effective at very high scale due to reserved capacity pricing, but requires more operational overhead.

---

## Security Considerations at Scale

### Current (Prototype)
- API keys in environment variables ✅
- HTTPS by default (Vercel) ✅
- No user auth (acceptable for demo)

### Production Requirements
- [ ] User authentication
- [ ] Rate limiting per user
- [ ] API key rotation strategy
- [ ] Input sanitization (code content)
- [ ] Output sanitization (AI responses)
- [ ] Audit logging
- [ ] GDPR compliance (if EU users)

### Code Security
- Never execute user code on server
- Sanitize code before storing
- Limit file size uploads
- Scan for malicious patterns (optional)

---

## Performance Benchmarks to Track

| Metric | Target | How to Measure |
|--------|--------|----------------|
| Time to first AI response | <3s | Vercel Analytics |
| Editor load time | <1s | Lighthouse |
| Thread creation | <500ms | Custom logging |
| Real-time message delivery | <200ms | Supabase Dashboard |
| API error rate | <1% | Vercel Dashboard |

---

## Quick Wins Before Scaling

1. **Enable Vercel Analytics** - Free, gives you insights
2. **Add error tracking** - Sentry free tier
3. **Monitor API costs** - OpenAI dashboard alerts
4. **Database indexes** - Already in schema
5. **Cache static assets** - Next.js does this automatically

