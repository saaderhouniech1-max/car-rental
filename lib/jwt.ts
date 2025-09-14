import { SignJWT, jwtVerify, JWTPayload as JoseJWTPayload } from 'jose';
import { NextRequest } from 'next/server';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
);

const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key-change-in-production'
);

export interface JWTPayload extends JoseJWTPayload {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  firstName: string;
  lastName: string;
}

export interface RefreshTokenPayload extends JoseJWTPayload {
  userId: string;
  tokenVersion: number;
}

/**
 * Generate access token (short-lived)
 */
export async function generateAccessToken(payload: JWTPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('15m') // 15 minutes
    .setIssuer('nas-laan-platform')
    .setAudience('nas-laan-users')
    .sign(JWT_SECRET);
}

/**
 * Generate refresh token (long-lived)
 */
export async function generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d') // 7 days
    .setIssuer('nas-laan-platform')
    .setAudience('nas-laan-users')
    .sign(JWT_REFRESH_SECRET);
}

/**
 * Verify access token
 */
export async function verifyAccessToken(token: string): Promise<JWTPayload> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: 'nas-laan-platform',
      audience: 'nas-laan-users',
    });
    
    return payload as unknown as JWTPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
}

/**
 * Verify refresh token
 */
export async function verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
  try {
    const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET, {
      issuer: 'nas-laan-platform',
      audience: 'nas-laan-users',
    });
    
    return payload as unknown as RefreshTokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(request: NextRequest): string | null {
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  return authHeader.substring(7);
}

/**
 * Generate password reset token
 */
export async function generatePasswordResetToken(email: string): Promise<string> {
  const payload = { email, type: 'password_reset' };
  
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h') // 1 hour
    .setIssuer('nas-laan-platform')
    .setAudience('nas-laan-users')
    .sign(JWT_SECRET);
}

/**
 * Verify password reset token
 */
export async function verifyPasswordResetToken(token: string): Promise<{ email: string }> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: 'nas-laan-platform',
      audience: 'nas-laan-users',
    });
    
    const data = payload as any;
    
    if (data.type !== 'password_reset') {
      throw new Error('Invalid token type');
    }
    
    return { email: data.email };
  } catch (error) {
    throw new Error('Invalid or expired password reset token');
  }
}

/**
 * Generate email verification token
 */
export async function generateEmailVerificationToken(email: string): Promise<string> {
  const payload = { email, type: 'email_verification' };
  
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h') // 24 hours
    .setIssuer('nas-laan-platform')
    .setAudience('nas-laan-users')
    .sign(JWT_SECRET);
}

/**
 * Verify email verification token
 */
export async function verifyEmailVerificationToken(token: string): Promise<{ email: string }> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: 'nas-laan-platform',
      audience: 'nas-laan-users',
    });
    
    const data = payload as any;
    
    if (data.type !== 'email_verification') {
      throw new Error('Invalid token type');
    }
    
    return { email: data.email };
  } catch (error) {
    throw new Error('Invalid or expired email verification token');
  }
}