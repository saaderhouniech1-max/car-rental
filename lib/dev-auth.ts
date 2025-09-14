/**
 * Development Authentication System
 * Provides mock authentication for development and testing
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateAccessToken, JWTPayload } from './jwt';

// Mock user for development
const MOCK_USER: JWTPayload = {
  userId: 'dev-user-001',
  email: 'admin@naslaan.com',
  role: 'ADMIN',
  firstName: 'Admin',
  lastName: 'User',
  iat: Date.now(),
  exp: Date.now() + (15 * 60 * 1000), // 15 minutes
  iss: 'nas-laan-platform',
  aud: 'nas-laan-users'
};

// Mock token for development
const MOCK_TOKEN = 'dev-mock-jwt-token-for-testing';

/**
 * Generate a valid development token
 */
export async function generateDevToken(): Promise<string> {
  if (process.env.NODE_ENV === 'development') {
    return await generateAccessToken(MOCK_USER);
  }
  return MOCK_TOKEN;
}

/**
 * Verify development token
 */
export function verifyDevToken(token: string): JWTPayload | null {
  if (process.env.NODE_ENV === 'development' && token === MOCK_TOKEN) {
    return MOCK_USER;
  }
  return null;
}

/**
 * Development authentication middleware
 */
export function withDevAuth<T = any>(
  handler: (request: NextRequest, user: JWTPayload) => Promise<NextResponse<T>>
) {
  return async (request: NextRequest): Promise<NextResponse<T>> => {
    try {
      // Extract token from header
      const authHeader = request.headers.get('authorization');
      const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
      
      if (!token) {
        throw new Error('No authentication token provided');
      }

      // Check if it's a development token
      const devUser = verifyDevToken(token);
      if (devUser) {
        return await handler(request, devUser);
      }

      // If not a dev token, try regular JWT verification
      const { verifyAccessToken } = await import('./jwt');
      const user = await verifyAccessToken(token);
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
      );
    }
  };
}

/**
 * Get mock user data for development
 */
export function getMockUser() {
  return MOCK_USER;
}

/**
 * Get mock token for development
 */
export function getMockToken() {
  return MOCK_TOKEN;
}
