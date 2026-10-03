import { Request, Response, NextFunction } from 'express';

const mockEnv: { NODE_ENV: string; ADMIN_API_KEY?: string } = { NODE_ENV: 'development' };
jest.mock('../../src/config/env', () => ({ env: mockEnv }));

import { requireAdminKey } from '../../src/middleware/adminAuth';

function run(headers: Record<string, string> = {}) {
  const req = { headers } as unknown as Request;
  const res = { status: jest.fn().mockReturnThis(), json: jest.fn() } as unknown as Response;
  const next = jest.fn() as NextFunction;
  requireAdminKey(req, res, next);
  return { res, next };
}

describe('requireAdminKey', () => {
  afterEach(() => {
    mockEnv.NODE_ENV = 'development';
    delete mockEnv.ADMIN_API_KEY;
  });

  it('allows access in development when no key is configured', () => {
    const { next } = run();
    expect(next).toHaveBeenCalled();
  });

  it('fails closed in production when no key is configured', () => {
    mockEnv.NODE_ENV = 'production';
    const { res, next } = run();
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('rejects a missing or wrong key', () => {
    mockEnv.ADMIN_API_KEY = 'correct-key-123';
    expect(run().next).not.toHaveBeenCalled();
    expect(run({ 'x-admin-key': 'wrong' }).res.status).toHaveBeenCalledWith(401);
  });

  it('accepts the correct key', () => {
    mockEnv.ADMIN_API_KEY = 'correct-key-123';
    expect(run({ 'x-admin-key': 'correct-key-123' }).next).toHaveBeenCalled();
  });
});
