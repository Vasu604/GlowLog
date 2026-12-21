import { Router } from 'express';
import { login, logout, refresh, register } from '../../controllers/auth.controller';
import { authRateLimiter } from '../../middleware/rateLimit';
import { validate } from '../../middleware/validate';
import { loginSchema, logoutSchema, refreshSchema, registerSchema } from '../../schemas/auth.schema';
import { asyncHandler } from '../../utils/asyncHandler';

export const authRouter = Router();

authRouter.use(authRateLimiter);
authRouter.post('/register', validate(registerSchema), asyncHandler(register));
authRouter.post('/login', validate(loginSchema), asyncHandler(login));
authRouter.post('/refresh', validate(refreshSchema), asyncHandler(refresh));
authRouter.post('/logout', validate(logoutSchema), asyncHandler(logout));
