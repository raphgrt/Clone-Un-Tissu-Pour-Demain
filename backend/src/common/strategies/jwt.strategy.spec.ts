import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { UsersService } from '../../users/users.service';
import { UnauthorizedException } from '@nestjs/common';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let usersService: UsersService;

  const mockUsersService = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    usersService = module.get<UsersService>(UsersService);

    process.env.JWT_SECRET = 'test-secret';
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user when user exists and is active', async () => {
      const payload = {
        sub: 1,
        email: 'test@example.com',
        username: 'johndoe',
        baseRole: 'MEMBER' as const,
        roles: [{ id: 1, name: 'MEMBER' }],
      };
      const expectedUser = {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        baseRole: 'MEMBER',
        isActive: true,
      };

      mockUsersService.findOne.mockResolvedValue(expectedUser);

      const result = await strategy.validate(payload);

      expect(result).toEqual({ ...expectedUser, roles: [{ id: 1, name: 'MEMBER' }] });
      expect(mockUsersService.findOne).toHaveBeenCalledWith(1);
    });

    it('should throw UnauthorizedException when user does not exist', async () => {
      const payload = {
        sub: 999,
        email: 'nonexistent@example.com',
        username: 'unknown',
        baseRole: 'MEMBER' as const,
        roles: [{ id: 1, name: 'MEMBER' }],
      };

      mockUsersService.findOne.mockResolvedValue(null);

      await expect(strategy.validate(payload)).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException when user is not active', async () => {
      const payload = {
        sub: 1,
        email: 'test@example.com',
        username: 'johndoe',
        baseRole: 'MEMBER' as const,
        roles: [{ id: 1, name: 'MEMBER' }],
      };
      const inactiveUser = {
        id: 1,
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        baseRole: 'MEMBER',
        isActive: false,
      };

      mockUsersService.findOne.mockResolvedValue(inactiveUser);

      await expect(strategy.validate(payload)).rejects.toThrow(
        'Compte désactivé',
      );
    });
  });
});
