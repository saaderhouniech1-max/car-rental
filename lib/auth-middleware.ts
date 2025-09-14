import { NextRequest, NextResponse } from 'next/server';
import { verifyAccessToken, extractTokenFromHeader, JWTPayload } from './jwt';
import { getTokenFromCookies } from './cookie-utils';
import { userDb } from './user-db';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload & { id: string };
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  firstName: string;
  lastName: string;
}

/**
 * Extract token from request (tries header first, then cookies)
 */
function extractTokenFromRequest(request: NextRequest): string | null {
  // Try Authorization header first
  const headerToken = extractTokenFromHeader(request);
  if (headerToken) {
    return headerToken;
  }

  // Fallback to cookies
  const { accessToken } = getTokenFromCookies(request);
  return accessToken;
}

/**
 * Extract and verify authentication token from request
 */
async function extractAndVerifyToken(request: NextRequest): Promise<AuthenticatedUser> {
  const token = extractTokenFromRequest(request);
  
  if (!token) {
    throw new Error('No authentication token provided');
  }

  const payload = await verifyAccessToken(token);
  
  // Verify user still exists in database
  const user = await userDb.findById(payload.userId);
  if (!user) {
    throw new Error('User not found or account deleted');
  }

  return {
    id: payload.userId,
    email: payload.email,
    role: payload.role,
    firstName: payload.firstName,
    lastName: payload.lastName,
  };
}

/**
 * Authentication middleware for API routes
 * Returns user data and optional error response
 */
export async function authenticateUser(request: NextRequest): Promise<{
  user: AuthenticatedUser;
  response?: NextResponse;
}> {
  try {
    const user = await extractAndVerifyToken(request);
    return { user };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
    
    const response = NextResponse.json(
      { 
        success: false,
        message: errorMessage,
        error: 'UNAUTHORIZED'
      },
      { status: 401 }
    );

    return { user: {} as AuthenticatedUser, response };
  }
}

/**
 * Higher-order function to wrap API route handlers with authentication
 * Usage: export const GET = withAuth(async (req, user) => { ... })
 */
export function withAuth<T = any>(
  handler: (request: NextRequest, user: AuthenticatedUser) => Promise<NextResponse<T>>
) {
  return async (request: NextRequest): Promise<NextResponse<T>> => {
    try {
      const user = await extractAndVerifyToken(request);
      return await handler(request, user);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
      
      return NextResponse.json(
        { 
          success: false,
          message: errorMessage,
          error: 'UNAUTHORIZED'
        },
        { status: 401 }
      ) as NextResponse<T>;
    }
  };
}

/**
 * CORS middleware
 */
export function corsMiddleware() {
  return (request: NextRequest): NextResponse | null => {
    if (request.method === 'OPTIONS') {
      const response = new NextResponse(null, { status: 200 });
      response.headers.set('Access-Control-Allow-Origin', '*');
      response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
      response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      response.headers.set('Access-Control-Max-Age', '86400');
      return response;
    }
    
    return null;
  };
}

/**
 * Utility function to check if user has required role
 */
export function requireRole(allowedRoles: ('USER' | 'ADMIN' | 'MODERATOR')[]) {
  return (user: AuthenticatedUser): boolean => {
    return allowedRoles.includes(user.role);
  };
}

/**
 * Higher-order function to wrap API route handlers with role-based authentication
 * Usage: export const GET = withRole(['ADMIN'], async (req, user) => { ... })
 */
export function withRole<T = any>(
  allowedRoles: ('USER' | 'ADMIN' | 'MODERATOR')[],
  handler: (request: NextRequest, user: AuthenticatedUser) => Promise<NextResponse<T>>
) {
  return withAuth(async (request: NextRequest, user: AuthenticatedUser) => {
    if (!requireRole(allowedRoles)(user)) {
      return NextResponse.json(
        { 
          success: false,
          message: 'Insufficient permissions',
          error: 'FORBIDDEN'
        },
        { status: 403 }
      ) as NextResponse<T>;
    }
    
    return await handler(request, user);
  });
}
