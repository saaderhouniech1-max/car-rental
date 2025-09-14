import { hashPassword, verifyPassword } from './password';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'USER' | 'ADMIN' | 'MODERATOR';
  phoneNumber?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  tokenVersion: number;
}

// In-memory database for demo purposes
// In production, this would be replaced with a real database
class UserDatabase {
  private users: Map<string, User> = new Map();
  private emailIndex: Map<string, string> = new Map();
  private initialized = false;

  constructor() {
    // Initialize synchronously without async operations
  }

  private async ensureInitialized() {
    if (this.initialized) return;
    
    await this.initializeDefaultUsers();
    this.initialized = true;
  }

  private async initializeDefaultUsers() {
    // Create default admin user
    const adminUser: User = {
      id: 'admin-1',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@naslaan.com',
      password: await hashPassword('password123'),
      role: 'ADMIN',
      phoneNumber: '+1234567890',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenVersion: 1,
    };

    // Create default regular user
    const regularUser: User = {
      id: 'user-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'user1@example.com',
      password: await hashPassword('password123'),
      role: 'USER',
      phoneNumber: '+1987654321',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenVersion: 1,
    };

    // Create demo user
    const demoUser: User = {
      id: 'demo-1',
      firstName: 'Demo',
      lastName: 'User',
      email: 'demo@naslaan.com',
      password: await hashPassword('demo123'),
      role: 'USER',
      phoneNumber: '+1555123456',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenVersion: 1,
    };

    this.users.set(adminUser.id, adminUser);
    this.users.set(regularUser.id, regularUser);
    this.users.set(demoUser.id, demoUser);

    this.emailIndex.set(adminUser.email, adminUser.id);
    this.emailIndex.set(regularUser.email, regularUser.id);
    this.emailIndex.set(demoUser.email, demoUser.id);
  }

  async createUser(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    role?: 'USER' | 'ADMIN' | 'MODERATOR';
  }): Promise<User> {
    await this.ensureInitialized();
    // Check if email already exists
    if (this.emailIndex.has(userData.email)) {
      throw new Error('Email already exists');
    }

    const id = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const hashedPassword = await hashPassword(userData.password);

    const user: User = {
      id,
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'USER',
      phoneNumber: userData.phoneNumber,
      emailVerified: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tokenVersion: 1,
    };

    this.users.set(id, user);
    this.emailIndex.set(userData.email, id);

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    await this.ensureInitialized();
    const userId = this.emailIndex.get(email);
    if (!userId) return null;
    
    return this.users.get(userId) || null;
  }

  async findById(id: string): Promise<User | null> {
    await this.ensureInitialized();
    return this.users.get(id) || null;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | null> {
    const user = this.users.get(id);
    if (!user) return null;

    const updatedUser = {
      ...user,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async verifyPassword(email: string, password: string): Promise<User | null> {
    await this.ensureInitialized();
    const user = await this.findByEmail(email);
    if (!user) return null;

    const isValid = await verifyPassword(password, user.password);
    return isValid ? user : null;
  }

  async changePassword(id: string, newPassword: string): Promise<boolean> {
    const user = this.users.get(id);
    if (!user) return false;

    const hashedPassword = await hashPassword(newPassword);
    user.password = hashedPassword;
    user.tokenVersion += 1; // Invalidate existing refresh tokens
    user.updatedAt = new Date().toISOString();

    this.users.set(id, user);
    return true;
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async deleteUser(id: string): Promise<boolean> {
    const user = this.users.get(id);
    if (!user) return false;

    this.users.delete(id);
    this.emailIndex.delete(user.email);
    return true;
  }

  async incrementTokenVersion(id: string): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.tokenVersion += 1;
      user.updatedAt = new Date().toISOString();
      this.users.set(id, user);
    }
  }

  // Utility method to get user without password for responses
  getUserSafe(user: User): Omit<User, 'password' | 'tokenVersion'> {
    const { password, tokenVersion, ...safeUser } = user;
    return safeUser;
  }
}

// Export singleton instance
export const userDb = new UserDatabase();