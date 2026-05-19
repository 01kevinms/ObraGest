jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare:jest.fn()
}));


export const jwtMock = {
  sign: jest.fn(),
  signAsync: jest.fn(),
  verify: jest.fn(),
};

export const createPrismaMock = () => ({
  user: {
    findUnique: jest.fn(),
    create: jest.fn(),
  },
});

export const makeUser = (override?: Partial<any>) => ({
  id: '1',
  name: 'test',
  email: 'test@gmail.com',
  password: 'hashedPassword',
  ...override,
});