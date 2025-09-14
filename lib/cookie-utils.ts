import { NextRequest, NextResponse } from 'next/server';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken, JWTPayload, RefreshTokenPayload } from './jwt';
import { userDb } from './user-db';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
};

const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';

/**
 * Set authentication cookies
 */
export async function setAuthCookies(
  response: NextResponse,
  user: { id: string; email: string; role: string; firstName: string; lastName: string }
): Promise<NextResponse> {
  try {
    // Get user data from database to get tokenVersion
    const userData = await userDb.findById(user.id);
    if (!userData) {
      throw new Error('User not found in database');
    }

    // Generate tokens
    const accessToken = await generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role as any,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const refreshToken = await generateRefreshToken({
      userId: user.id,
      tokenVersion: userData.tokenVersion,
    });

    // Set cookies
    response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
      ...COOKIE_OPTIONS,
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    response.cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, COOKIE_OPTIONS);

    return response;
  } catch (error) {
    console.error('Error setting auth cookies:', error);
    throw error;
  }
}

/**
 * Clear authentication cookies
 */
export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.set(ACCESS_TOKEN_COOKIE, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });

  response.cookies.set(REFRESH_TOKEN_COOKIE, '', {
    ...COOKIE_OPTIONS,
    maxAge: 0,
  });

  return response;
}

/**
 * Extract token from cookies
 */
export function getTokenFromCookies(request: NextRequest): {
  accessToken: string | null;
  refreshToken: string | null;
} {
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value || null;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value || null;

  return { accessToken, refreshToken };
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const payload = await verifyRefreshToken(refreshToken);
    
    // Verify user still exists and token version matches
    const user = await userDb.findById(payload.userId);
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      return null;
    }

    // Generate new access token
    const newAccessToken = await generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    return newAccessToken;
  } catch (error) {
    return null;
  }
}

/**
 * Update access token cookie
 */
export function updateAccessTokenCookie(
  response: NextResponse,
  accessToken: string
): NextResponse {
  response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  return response;
}

/**
 * Invalidate refresh token (for logout)
 */
export async function invalidateRefreshToken(userId: string): Promise<void> {
  await userDb.incrementTokenVersion(userId);
}
