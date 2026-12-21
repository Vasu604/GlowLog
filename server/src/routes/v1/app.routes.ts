import { Router } from 'express';
import { z } from 'zod';
import { DISCLAIMER_VERSION } from '../../shared/types';
import { scoreQuiz, type QuizAnswerId } from '../../shared/quiz';
import {
  combineUndertone,
  depthFromRgb,
  hexToRgb,
  visualUndertoneFromRgb,
  type JewelryAnswer,
  type SunAnswer,
  type VeinAnswer,
} from '../../shared/tone';
import { finishRulesFor } from '../../shared/finish';
import { findIngredientConflicts } from '../../shared/conflicts';
import { analyzeIngredientList } from '../../shared/ingredients';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { AuditLog } from '../../models/AuditLog';
import { BreakoutLog } from '../../models/BreakoutLog';
import { ColorMatrixEntry } from '../../models/ColorMatrixEntry';
import { Concern } from '../../models/Concern';
import { Consent } from '../../models/Consent';
import { HabitLog } from '../../models/HabitLog';
import { Product } from '../../models/Product';
import { UserShelfItem } from '../../models/UserShelfItem';
import { PushToken } from '../../models/PushToken';
import { QuizResult } from '../../models/QuizResult';
import { RefreshToken } from '../../models/RefreshToken';
import { Remedy } from '../../models/Remedy';
import { Routine } from '../../models/Routine';
import { RoutineLog } from '../../models/RoutineLog';
import { SkinScan } from '../../models/SkinScan';
import { ToneProfile } from '../../models/ToneProfile';
import { User } from '../../models/User';
import { getSkinAnalysisProvider } from '../../providers';
import { computeInsights } from '../../services/insights.service';
import { deleteObject, presignRead, presignUpload, readObject } from '../../storage';
import { AppError } from '../../utils/AppError';
import { asyncHandler } from '../../utils/asyncHandler';
import { cursorFilter, parseLimit, toCursorPage } from '../../utils/pagination';

export const appRouter = Router();
appRouter.use(requireAuth);

function uid(req: { userId?: { toString(): string } }): string {
  if (!req.userId) {
    throw new AppError('Authentication required', 401, 'UNAUTHORIZED');
  }
  return req.userId.toString();
}

const consentSchema = z.object({
  photoStorage: z.boolean(),
  cloudAnalysis: z.boolean(),
  deleteMyDataAcknowledged: z.boolean(),
  disclaimerAccepted: z.literal(true),
  disclaimerVersion: z.string().min(1),
});

appRouter.post(
  '/consent',
  validate(consentSchema),
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const body = req.body as z.infer<typeof consentSchema>;
    const consent = await Consent.create({
      userId,
      ...body,
      acceptedAt: new Date(),
    });
    await AuditLog.create({
      userId,
      action: 'consent.accepted',
      metadata: { disclaimerVersion: body.disclaimerVersion, photoStorage: body.photoStorage },
    });
    res.status(201).json({ data: consent });
  }),
);

appRouter.get(
  '/consent',
  asyncHandler(async (req, res) => {
    const history = await Consent.find({ userId: uid(req) }).sort({ acceptedAt: -1 }).lean();
    res.json({ data: { history, currentVersion: DISCLAIMER_VERSION } });
  }),
);

const quizSchema = z.object({
  answers: z.array(z.string()).length(5),
});

appRouter.post(
  '/quiz',
  validate(quizSchema),
  asyncHandler(async (req, res) => {
    const answers = (req.body as z.infer<typeof quizSchema>).answers as QuizAnswerId[];
    const scored = scoreQuiz(answers);
    const result = await QuizResult.create({
      userId: uid(req),
      answers,
      skinType: scored.skinType,
      scores: scored.scores,
    });
    res.status(201).json({ data: result });
  }),
);

appRouter.get(
  '/quiz',
  asyncHandler(async (req, res) => {
    const latest = await QuizResult.findOne({ userId: uid(req) }).sort({ createdAt: -1 });
    res.json({ data: latest });
  }),
);

appRouter.post(
  '/scans/presign',
  asyncHandler(async (req, res) => {
    const latestConsent = await Consent.findOne({ userId: uid(req) }).sort({ acceptedAt: -1 });
    if (!latestConsent?.photoStorage || !latestConsent.disclaimerAccepted) {
      throw new AppError('Photo consent and disclaimer are required before scanning', 403, 'FORBIDDEN');
    }
    res.status(201).json({ data: presignUpload(uid(req)) });
  }),
);

const scanCreateSchema = z.object({
  imageKey: z.string().min(3),
  thumbnailKey: z.string().optional(),
  lighting: z.object({
    luminance: z.number(),
    rbRatio: z.number(),
    tooDark: z.boolean(),
    tooYellow: z.boolean(),
  }),
  sampledHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

appRouter.post(
  '/scans',
  validate(scanCreateSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof scanCreateSchema>;
    if (!body.imageKey.startsWith(`${uid(req)}/`)) {
      throw new AppError('Invalid image key', 400, 'VALIDATION_ERROR');
    }
    const image = await readObject(body.imageKey);
    const provider = getSkinAnalysisProvider();
    const analysis = await provider.analyze({
      image,
      sampledHex: body.sampledHex,
      lighting: body.lighting,
    });
    const scan = await SkinScan.create({
      userId: uid(req),
      imageKey: body.imageKey,
      thumbnailKey: body.thumbnailKey ?? body.imageKey.replace(/(\.[a-z]+)$/i, '-thumb.jpg'),
      lighting: body.lighting,
      sampledHex: body.sampledHex,
      scores: analysis.scores,
      provider: analysis.provider,
      providerRaw: analysis.raw,
    });
    res.status(201).json({
      data: {
        ...scan.toObject(),
        imageUrl: presignRead(scan.imageKey),
        thumbnailUrl: scan.thumbnailKey ? presignRead(scan.thumbnailKey) : null,
      },
    });
  }),
);

appRouter.get(
  '/scans',
  asyncHandler(async (req, res) => {
    const limit = parseLimit(req.query.limit);
    const docs = await SkinScan.find({ userId: uid(req), ...cursorFilter(req.query.cursor) })
      .sort({ _id: -1 })
      .limit(limit + 1);
    const page = toCursorPage(docs, limit);
    res.json({
      data: {
        items: page.items.map((scan) => ({
          ...scan.toObject(),
          imageUrl: presignRead(scan.imageKey),
          thumbnailUrl: scan.thumbnailKey ? presignRead(scan.thumbnailKey) : null,
        })),
        nextCursor: page.nextCursor,
      },
    });
  }),
);

appRouter.delete(
  '/scans/:id',
  asyncHandler(async (req, res) => {
    const scanId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!scanId) {
      throw new AppError('Scan not found', 404, 'NOT_FOUND');
    }
    const scan = await SkinScan.findOne({ _id: scanId, userId: uid(req) });
    if (!scan) {
      throw new AppError('Scan not found', 404, 'NOT_FOUND');
    }
    await deleteObject(scan.imageKey);
    if (scan.thumbnailKey) {
      await deleteObject(scan.thumbnailKey);
    }
    await scan.deleteOne();
    res.json({ data: { success: true } });
  }),
);

const toneSchema = z.object({
  sampledHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  vein: z.enum(['blue-purple', 'green', 'mixed']),
  jewelry: z.enum(['silver', 'gold', 'both']),
  sun: z.enum(['burns', 'tans', 'both']),
  depth: z.enum(['fair', 'light', 'medium', 'wheatish', 'deep', 'rich']).optional(),
  undertone: z.enum(['warm', 'cool', 'neutral']).optional(),
});

appRouter.post(
  '/tone',
  validate(toneSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof toneSchema>;
    const rgb = hexToRgb(body.sampledHex);
    const visual = visualUndertoneFromRgb(rgb);
    const quiz = {
      vein: body.vein as VeinAnswer,
      jewelry: body.jewelry as JewelryAnswer,
      sun: body.sun as SunAnswer,
    };
    const combined = combineUndertone(visual, quiz);
    const profile = await ToneProfile.findOneAndUpdate(
      { userId: uid(req) },
      {
        sampledHex: body.sampledHex.toUpperCase(),
        depth: body.depth ?? depthFromRgb(rgb),
        visualUndertone: visual,
        quizUndertone: combined,
        undertone: body.undertone ?? combined,
        manualOverride: Boolean(body.depth || body.undertone),
        vein: body.vein,
        jewelry: body.jewelry,
        sun: body.sun,
      },
      { upsert: true, returnDocument: 'after' },
    );
    res.status(201).json({ data: profile });
  }),
);

appRouter.get(
  '/tone',
  asyncHandler(async (req, res) => {
    const profile = await ToneProfile.findOne({ userId: uid(req) });
    res.json({ data: profile });
  }),
);

appRouter.get(
  '/remedies',
  asyncHandler(async (req, res) => {
    const quiz = await QuizResult.findOne({ userId: uid(req) }).sort({ createdAt: -1 });
    const concernDoc = await Concern.findOne({ userId: uid(req) });
    const filter: Record<string, unknown> = {};
    if (quiz) filter.skinTypes = quiz.skinType;
    if (concernDoc?.concerns.length) filter.concerns = { $in: concernDoc.concerns };
    const remedies = await Remedy.find(filter).limit(20);
    res.json({ data: { items: remedies, disclaimer: 'Patch test 24h first. Wellness tips only.' } });
  }),
);

appRouter.get(
  '/products',
  asyncHandler(async (req, res) => {
    const tier = req.query.tier === 'luxury' ? 'luxury' : 'budget';
    const quiz = await QuizResult.findOne({ userId: uid(req) }).sort({ createdAt: -1 });
    const filter: Record<string, unknown> = { tier };
    if (quiz) filter.skinTypes = quiz.skinType;
    const products = await Product.find(filter).sort({ category: 1, priceINR: 1 });
    const total = products.reduce((sum, product) => sum + product.priceINR, 0);
    res.json({ data: { items: products, totalINR: total, sampleData: true } });
  }),
);

const concernSchema = z.object({
  concerns: z.array(z.enum(['acne', 'dark-spots', 'dullness', 'fine-lines', 'dehydration'])),
});

appRouter.get(
  '/concerns',
  asyncHandler(async (req, res) => {
    const doc = await Concern.findOne({ userId: uid(req) });
    res.json({ data: doc ?? { concerns: [] } });
  }),
);

appRouter.post(
  '/concerns',
  validate(concernSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof concernSchema>;
    const doc = await Concern.findOneAndUpdate(
      { userId: uid(req) },
      { concerns: body.concerns },
      { upsert: true, returnDocument: 'after' },
    );
    res.json({ data: doc });
  }),
);

appRouter.get(
  '/profile-card',
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const [quiz, tone, concernDoc] = await Promise.all([
      QuizResult.findOne({ userId }).sort({ createdAt: -1 }),
      ToneProfile.findOne({ userId }),
      Concern.findOne({ userId }),
    ]);
    const skinType = quiz?.skinType ?? 'combination';
    const depth = tone?.depth ?? 'medium';
    const undertone = tone?.undertone ?? 'warm';
    const matrix = await ColorMatrixEntry.findOne({ depth, undertone, skinType });
    const finish = finishRulesFor(skinType);
    const remedies = await Remedy.find({
      skinTypes: skinType,
      ...(concernDoc?.concerns.length ? { concerns: { $in: concernDoc.concerns } } : {}),
    }).limit(3);
    res.json({
      data: {
        profileLine: `${capitalize(skinType)} • ${capitalize(depth === 'wheatish' ? 'Wheatish/Tan' : depth)} • ${capitalize(undertone)}`,
        swatches: [...(matrix?.lip ?? []), ...(matrix?.blush ?? []), ...(matrix?.outfit ?? [])].slice(0, 6),
        finish,
        remedies,
        disclaimer: 'Wellness tool, not medical advice',
      },
    });
  }),
);

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const routineSchema = z.object({
  period: z.enum(['AM', 'PM']),
  tier: z.enum(['budget', 'luxury']).default('budget'),
  steps: z
    .array(
      z.object({
        order: z.number().int().positive(),
        category: z.enum(['cleanser', 'serum', 'moisturizer', 'sunscreen']),
        productRef: z.string().nullable().optional(),
        label: z.string(),
        reminderTime: z.string().nullable().optional(),
      }),
    )
    .optional(),
});

appRouter.put(
  '/routines',
  validate(routineSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof routineSchema>;
    const products = await Product.find({ tier: body.tier }).sort({ category: 1 });
    const order = ['cleanser', 'serum', 'moisturizer', 'sunscreen'] as const;
    const defaultSteps = order
      .filter((category) => body.period === 'AM' || category !== 'sunscreen')
      .map((category, index) => {
        const product = products.find((item) => item.category === category);
        return {
          order: index + 1,
          category,
          productRef: product?._id ?? null,
          label: product?.name ?? category,
          reminderTime: category === 'sunscreen' ? '08:00' : body.period === 'AM' ? '07:30' : '21:00',
        };
      });
    const routine = await Routine.findOneAndUpdate(
      { userId: uid(req), period: body.period },
      { tier: body.tier, steps: body.steps ?? defaultSteps },
      { upsert: true, returnDocument: 'after' },
    );
    const ingredients = products.flatMap((product) => product.ingredients);
    res.json({ data: { routine, conflicts: findIngredientConflicts(ingredients) } });
  }),
);

appRouter.get(
  '/routines',
  asyncHandler(async (req, res) => {
    const routines = await Routine.find({ userId: uid(req) });
    res.json({ data: routines });
  }),
);

const routineLogSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  period: z.enum(['AM', 'PM']),
  completedOrders: z.array(z.number().int().positive()),
});

appRouter.post(
  '/routine-logs',
  validate(routineLogSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof routineLogSchema>;
    const log = await RoutineLog.findOneAndUpdate(
      { userId: uid(req), date: body.date, period: body.period },
      { completedOrders: body.completedOrders },
      { upsert: true, returnDocument: 'after' },
    );
    res.json({ data: log });
  }),
);

appRouter.get(
  '/routine-logs',
  asyncHandler(async (req, res) => {
    const logs = await RoutineLog.find({ userId: uid(req) }).sort({ date: -1 }).limit(60);
    res.json({ data: logs });
  }),
);

const habitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sleepHours: z.number().min(0).max(24),
  waterGlasses: z.number().min(0).max(30),
  stress: z.number().min(1).max(5),
  sunMinutes: z.number().min(0).max(600),
  spfUsed: z.boolean().optional(),
});

appRouter.post(
  '/habits',
  validate(habitSchema),
  asyncHandler(async (req, res) => {
    const body = req.body as z.infer<typeof habitSchema>;
    const log = await HabitLog.findOneAndUpdate(
      { userId: uid(req), date: body.date },
      body,
      { upsert: true, returnDocument: 'after' },
    );
    res.json({ data: log });
  }),
);

appRouter.get(
  '/habits',
  asyncHandler(async (req, res) => {
    const days = req.query.range === '30' ? 30 : 7;
    const logs = await HabitLog.find({ userId: uid(req) }).sort({ date: -1 }).limit(days);
    res.json({ data: logs.reverse() });
  }),
);

appRouter.get(
  '/insights',
  asyncHandler(async (req, res) => {
    res.json({ data: await computeInsights(uid(req)) });
  }),
);

appRouter.post(
  '/ingredients/analyze',
  validate(
    z.object({
      text: z.string().min(2).max(4000),
      productName: z.string().max(120).optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const body = req.body as { text: string; productName?: string };
    const shelf = await UserShelfItem.find({ userId: uid(req) });
    const shelfIngredients = shelf.flatMap((item) => item.ingredients);
    const analysis = analyzeIngredientList(body.text, [...shelfIngredients, 'retinol']);
    if (body.productName) {
      analysis.productName = body.productName;
    }
    if (analysis.conflicts.some((conflict) => conflict.a === 'retinol' || conflict.b === 'retinol')) {
      analysis.flags.push('Conflicts with your retinol serum (PM)');
    }
    res.json({ data: analysis });
  }),
);

appRouter.post(
  '/breakouts',
  validate(
    z.object({
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      area: z.enum(['forehead', 'nose', 'cheek', 'chin', 'jaw']),
      severity: z.number().int().min(1).max(5),
      triggers: z.array(z.enum(['new-product', 'dairy', 'period', 'stress', 'poor-sleep', 'sun'])),
      redFlags: z.array(z.enum(['pain', 'bleeding', 'changing-mole', 'spreading-rash'])).optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      date: string;
      area: 'forehead' | 'nose' | 'cheek' | 'chin' | 'jaw';
      severity: number;
      triggers: Array<'new-product' | 'dairy' | 'period' | 'stress' | 'poor-sleep' | 'sun'>;
      redFlags?: Array<'pain' | 'bleeding' | 'changing-mole' | 'spreading-rash'>;
    };
    const log = await BreakoutLog.create({
      userId: uid(req),
      ...body,
      redFlags: body.redFlags ?? [],
    });
    const uniqueDays = await BreakoutLog.distinct('date', { userId: uid(req) });
    res.status(201).json({
      data: {
        log,
        showDermatologistCard: (body.redFlags ?? []).length > 0,
        sampleSize: uniqueDays.length,
      },
    });
  }),
);

appRouter.get(
  '/breakouts',
  asyncHandler(async (req, res) => {
    const logs = await BreakoutLog.find({ userId: uid(req) }).sort({ date: -1 }).limit(90);
    res.json({ data: logs });
  }),
);

appRouter.post(
  '/shelf',
  validate(
    z.object({
      name: z.string().min(1).max(120),
      ingredients: z.array(z.string()).optional(),
      productId: z.string().optional(),
      paoMonths: z.number().int().positive().optional(),
    }),
  ),
  asyncHandler(async (req, res) => {
    const body = req.body as {
      name: string;
      ingredients?: string[];
      productId?: string;
      paoMonths?: number;
    };
    const item = await UserShelfItem.create({
      userId: uid(req),
      name: body.name,
      ingredients: body.ingredients ?? [],
      productId: body.productId && /^[a-f0-9]{24}$/i.test(body.productId) ? body.productId : null,
      openedAt: new Date(),
      paoMonths: body.paoMonths ?? 6,
    });
    res.status(201).json({ data: item });
  }),
);

appRouter.get(
  '/shelf',
  asyncHandler(async (req, res) => {
    const items = await UserShelfItem.find({ userId: uid(req) }).sort({ createdAt: -1 });
    res.json({ data: items });
  }),
);

appRouter.get(
  '/share-card',
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const [quiz, tone, am, pm] = await Promise.all([
      QuizResult.findOne({ userId }).sort({ createdAt: -1 }),
      ToneProfile.findOne({ userId }),
      Routine.findOne({ userId, period: 'AM' }),
      Routine.findOne({ userId, period: 'PM' }),
    ]);
    const matrix = await ColorMatrixEntry.findOne({
      depth: tone?.depth ?? 'medium',
      undertone: tone?.undertone ?? 'warm',
      skinType: quiz?.skinType ?? 'combination',
    });
    res.json({
      data: {
        profileLine: `${capitalize(quiz?.skinType ?? 'combination')} • ${capitalize(tone?.depth ?? 'medium')} • ${capitalize(tone?.undertone ?? 'warm')}`,
        am: am?.steps.map((step) => step.label).join(', ') ?? 'cleanse, serum, SPF',
        pm: pm?.steps.map((step) => step.label).join(', ') ?? 'cleanse, moisturizer',
        swatches: [...(matrix?.lip ?? []), ...(matrix?.blush ?? []), ...(matrix?.outfit ?? [])].slice(0, 6),
        disclaimer: 'Wellness tool, not medical advice',
      },
    });
  }),
);

appRouter.get(
  '/home',
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const today = new Date().toISOString().slice(0, 10);
    const [scan, habit, routine, quiz, user] = await Promise.all([
      SkinScan.findOne({ userId }).sort({ createdAt: -1 }),
      HabitLog.findOne({ userId, date: today }),
      Routine.findOne({ userId, period: 'AM' }),
      QuizResult.findOne({ userId }).sort({ createdAt: -1 }),
      User.findById(userId),
    ]);
    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const previous = await SkinScan.findOne({ userId, createdAt: { $lte: weekAgo } }).sort({
      createdAt: -1,
    });
    const score = scan?.scores.overall ?? 78;
    const delta = previous ? score - previous.scores.overall : 4;
    res.json({
      data: {
        greeting: `Good morning, ${user?.name ?? 'there'}`,
        name: user?.name ?? 'there',
        skinScore: score,
        weekDelta: delta,
        routineSummary: routine?.steps.map((step) => step.label).join(' > ') ?? 'AM cleanse > serum > SPF',
        uv: { index: 7, level: 'High', tip: 'reapply SPF at 2pm' },
        habits: {
          water: habit ? `${habit.waterGlasses}/8` : '5/8',
          sleep: habit ? `${habit.sleepHours}h` : '7h',
          stress: habit ? (habit.stress <= 2 ? 'low' : habit.stress === 3 ? 'mid' : 'high') : 'low',
          sun: habit ? `${habit.sunMinutes}m` : '20m',
        },
        skinType: quiz?.skinType ?? null,
      },
    });
  }),
);

appRouter.post(
  '/push-tokens',
  validate(z.object({ token: z.string().min(8), platform: z.enum(['ios', 'android', 'web']) })),
  asyncHandler(async (req, res) => {
    const body = req.body as { token: string; platform: 'ios' | 'android' | 'web' };
    const saved = await PushToken.findOneAndUpdate(
      { token: body.token },
      { userId: uid(req), platform: body.platform },
      { upsert: true, returnDocument: 'after' },
    );
    res.status(201).json({ data: saved });
  }),
);

appRouter.get(
  '/me/export',
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const [user, consents, quizzes, scans, tone, concerns, habits, routines, logs, breakouts, shelf] =
      await Promise.all([
        User.findById(userId),
        Consent.find({ userId }),
        QuizResult.find({ userId }),
        SkinScan.find({ userId }),
        ToneProfile.findOne({ userId }),
        Concern.findOne({ userId }),
        HabitLog.find({ userId }),
        Routine.find({ userId }),
        RoutineLog.find({ userId }),
        BreakoutLog.find({ userId }),
        UserShelfItem.find({ userId }),
      ]);
    res.json({
      data: { user, consents, quizzes, scans, tone, concerns, habits, routines, logs, breakouts, shelf },
    });
  }),
);

appRouter.delete(
  '/me',
  asyncHandler(async (req, res) => {
    const userId = uid(req);
    const scans = await SkinScan.find({ userId });
    await Promise.all(
      scans.flatMap((scan) => [
        deleteObject(scan.imageKey),
        scan.thumbnailKey ? deleteObject(scan.thumbnailKey) : Promise.resolve(),
      ]),
    );
    await Promise.all([
      Consent.deleteMany({ userId }),
      QuizResult.deleteMany({ userId }),
      SkinScan.deleteMany({ userId }),
      ToneProfile.deleteMany({ userId }),
      Concern.deleteMany({ userId }),
      HabitLog.deleteMany({ userId }),
      Routine.deleteMany({ userId }),
      RoutineLog.deleteMany({ userId }),
      PushToken.deleteMany({ userId }),
      RefreshToken.deleteMany({ userId }),
      BreakoutLog.deleteMany({ userId }),
      UserShelfItem.deleteMany({ userId }),
      AuditLog.create({ userId, action: 'account.deleted', metadata: {} }),
      User.findByIdAndDelete(userId),
    ]);
    res.json({ data: { success: true } });
  }),
);
