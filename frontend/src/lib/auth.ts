export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: {
    id: number;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    baseRole: string;
    roles: Array<{
      id: number;
      name: string;
      color?: string;
      permissions: string;
    }>;
    isActive: boolean;
    joinedAt: string;
    updatedAt: string;
  };
}

export interface ApiError {
  message: string | string[];
  error: string;
  statusCode: number;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export class AuthService {
  static async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(Array.isArray(error.message) ? error.message[0] : error.message);
    }

    return response.json();
  }

  static async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error: ApiError = await response.json();
      throw new Error(Array.isArray(error.message) ? error.message[0] : error.message);
    }

    return response.json();
  }

  static setToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  static getToken(): string | null {
    return localStorage.getItem('auth_token');
  }

  static removeToken() {
    localStorage.removeItem('auth_token');
  }

  static setUser(user: AuthResponse['user']) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  static getUser(): AuthResponse['user'] | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  static removeUser() {
    localStorage.removeItem('user');
  }

  static logout() {
    this.removeToken();
    this.removeUser();
  }
}
