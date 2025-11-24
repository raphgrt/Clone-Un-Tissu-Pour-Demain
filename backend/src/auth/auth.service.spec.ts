import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException, ConflictException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs');

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  const mockUsersService = {
    findByEmail: jest.fn(),
    findByEmailWithPassword: jest.fn(),
    validatePassword: jest.fn(),
    create: jest.fn(),
    findOne: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user without password when credentials are valid', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        username: 'testuser',
        firstName: 'John',
        lastName: 'Doe',
        baseRole: 'MEMBER',
        isActive: true,
      };

      mockUsersService.findByEmailWithPassword = jest.fn().mockResolvedValue(mockUser);
      mockUsersService.validatePassword = jest.fn().mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'password123');

      expect(result.id).toBe(1);
      expect(result.email).toBe('test@example.com');
      expect(result).not.toHaveProperty('password');
    });

    it('should throw UnauthorizedException when user is not found', async () => {
      mockUsersService.findByEmailWithPassword = jest.fn().mockResolvedValue(null);

      await expect(service.validateUser('test@example.com', 'password123')).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        isActive: true,
      };

      mockUsersService.findByEmailWithPassword = jest.fn().mockResolvedValue(mockUser);
      mockUsersService.validatePassword = jest.fn().mockResolvedValue(false);

      await expect(service.validateUser('test@example.com', 'wrongPassword')).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('login', () => {
    it('should return access token for valid user', async () => {
      const loginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser = {
        id: 1,
        email: 'test@example.com',
        password: 'hashedPassword',
        username: 'testuser',
        firstName: 'John',
        lastName: 'Doe',
        baseRole: 'MEMBER',
        isActive: true,
        userRoles: [{ role: { id: 1, name: 'USER', color: null } }],
      };

      mockUsersService.findByEmailWithPassword.mockResolvedValue(mockUser);
      mockUsersService.validatePassword.mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue('jwt.token.here');

      const result = await service.login(loginDto);

      expect(result.access_token).toBe('jwt.token.here');
      expect(result.user).toBeDefined();
    });
  });

  describe('register', () => {
    it('should create a new user with hashed password', async () => {
      const registerDto = {
        email: 'new@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Doe',
      };

      const hashedPassword = 'hashedPassword123';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);

      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue({
        id: 2,
        ...registerDto,
        password: hashedPassword,
        userRoles: [],
      });

      mockJwtService.sign.mockReturnValue('jwt.token.here');

      const result = await service.register(registerDto);

      expect(result.access_token).toBe('jwt.token.here');
      expect(result.user).toBeDefined();
      expect(mockUsersService.create).toHaveBeenCalledWith(registerDto);
    });

    it('should throw ConflictException when email already exists', async () => {
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Doe',
      };

      const hashedPassword = 'hashedPassword123';
      (bcrypt.hash as jest.Mock).mockResolvedValue(hashedPassword);
      mockUsersService.create.mockRejectedValue(new ConflictException('Un utilisateur avec cet email existe déjà'));

      await expect(service.register(registerDto)).rejects.toThrow(ConflictException);
    });
  });
});
