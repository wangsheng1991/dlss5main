import type { VercelRequest, VercelResponse } from '@vercel/node';
import { database } from '../../server/admin.js';
import { collectOwnerMetrics } from '../../server/owner-metrics.js';
import { dodoConfigured } from '../_lib/dodo.js';
import { requireUser } from '../_lib/auth.js';

const DEFAULT_ADMIN_EMAIL = 'wustwangsheng@gmail.com';

const plans = {
  free: { monthlyCredits: 10, dailyGenerationLimit: 3, maxConcurrentJobs: 1 },
  pro: { monthlyCredits: 500, dailyGenerationLimit: 50, maxConcurrentJobs: 2 },
  team: { monthlyCredits: 2000, dailyGenerationLimit: 200, maxConcurrentJobs: 5 },
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const admins = (process.env.ADMIN_EMAILS || DEFAULT_ADMIN_EMAIL)
    .split(',')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

  try {
    const account = await requireUser(req);
    const email = (account.email || '').trim().toLowerCase();
    if (!email || !admins.includes(email)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const hoursParam = Number(Array.isArray(req.query?.hours) ? req.query.hours[0] : req.query?.hours);
    const windowHours = Number.isFinite(hoursParam) && hoursParam > 0 ? Math.min(720, Math.floor(hoursParam)) : 72;

    const metrics = await collectOwnerMetrics(database(), {
      windowHours,
      excludedUids: new Set([account.uid]),
      excludedEmails: new Set(admins),
    });

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      plans,
      services: {
        alphaNet: Boolean(process.env.ALPHANET_API_KEY && process.env.ALPHANET_BASE_URL),
        firebase: Boolean(process.env.FIREBASE_PROJECT_ID),
        billing: Boolean(
          (process.env.WAFFO_MERCHANT_ID && process.env.WAFFO_API_KEY) ||
            (process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET) ||
            (dodoConfigured() && process.env.DODO_PAYMENTS_WEBHOOK_KEY),
        ),
      },
      metrics,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    const status = (error as { status?: number })?.status;
    if (status === 401 || status === 403) {
      return res.status(status).json({ error: (error as Error).message || 'Authentication required' });
    }
    console.error('Admin overview failed', error);
    return res.status(503).json({ error: 'Admin service unavailable' });
  }
}
