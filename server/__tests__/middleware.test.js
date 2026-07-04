const { protect, authorizeRoles } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

describe('Auth Middleware', () => {
  describe('authorizeRoles', () => {
    it('should call next() if user role is authorized', () => {
      const req = {
        user: { role: 'admin' },
      };
      const res = {};
      const next = jest.fn();

      const middleware = authorizeRoles('admin', 'dietitian');
      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
      // next should be called without arguments
      expect(next).toHaveBeenCalledWith();
    });

    it('should return 403 if user role is not authorized', () => {
      const req = {
        user: { role: 'user' },
      };
      const res = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn(),
      };
      const next = jest.fn();

      const middleware = authorizeRoles('admin', 'dietitian');
      middleware(req, res, next);

      expect(next).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith(expect.objectContaining({
        success: false,
        message: expect.stringMatching(/not authorized/i),
      }));
    });
  });
});
