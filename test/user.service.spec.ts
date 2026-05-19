import './mocks/authmock';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';

import { AuthService } from '../src/auth/auth.service';
import { createPrismaMock,jwtMock, makeUser } from './mocks/authmock';
import { PrismaService } from '../src/prisma/prisma.service';


describe('AuthService', () => {
  let authService: AuthService;
  let prismaMock: ReturnType<typeof createPrismaMock>;
  const user=makeUser()

  beforeEach(async () => {
    prismaMock = createPrismaMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prismaMock,
        },
        {
          provide: JwtService,
          useValue: jwtMock,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('should create a user', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

    prismaMock.user.create.mockResolvedValue({
      id: user.id,
      name: user.name,
      email: user.email,
    });

    const result = await authService.registerUser({
      name: user.name,
      email: user.email,
      password: '123456',
    });

    expect(result).toEqual({
      id: user.id,
      name: user.name,
      email: user.email,
    });
  });


 it('should return access token', async () => {
  prismaMock.user.findUnique.mockResolvedValueOnce(user);
  (bcrypt.compare as jest.Mock).mockResolvedValue(true);
  jwtMock.signAsync.mockReturnValueOnce('accessToken');

  const result = await authService.loginUser({
    email: user.email,
    password: '123456', // senha REAL (não hash)
  });

  expect(result).toEqual({accessToken:'accessToken'});
  expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
    where: { email: user.email },
  });
  expect(bcrypt.compare).toHaveBeenCalledWith(
    '123456',
    user.password
  );
  expect(jwtMock.signAsync).toHaveBeenCalledWith({
    sub:user.id,
    email:user.email
  });
});


  it('should return user profile', async ()=>{
    prismaMock.user.findUnique.mockResolvedValueOnce({
      id:user.id,
      name: user.name,
      email: user.email,
    });
    const result = await authService.getProfile(user.id);
    expect(result).toEqual({
     id:user.id,
      name: user.name,
      email: user.email,
    })
   
  })
});