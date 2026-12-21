import type { Request, Response } from 'express';
import type { LoginInput, LogoutInput, RefreshInput, RegisterInput } from '../schemas/auth.schema';
import { loginUser, logoutSession, refreshSession, registerUser } from '../services/auth.service';

function userAgentOf(req: Request): string | null {
  const value = req.header('user-agent');
  return value && value.length > 0 ? value : null;
}

export async function register(req: Request, res: Response): Promise<void> {
  const result = await registerUser(req.body as RegisterInput, userAgentOf(req));
  res.status(201).json({ data: result });
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await loginUser(req.body as LoginInput, userAgentOf(req));
  res.status(200).json({ data: result });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body as RefreshInput;
  const tokens = await refreshSession(refreshToken, userAgentOf(req));
  res.status(200).json({ data: { tokens } });
}

export async function logout(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body as LogoutInput;
  await logoutSession(refreshToken);
  res.status(200).json({ data: { success: true } });
}
