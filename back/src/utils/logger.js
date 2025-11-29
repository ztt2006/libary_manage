const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const logOperation = async (userId, action, target, details = null, req = null) => {
  try {
    await prisma.operationLog.create({
      data: {
        userId,
        action,
        target,
        details,
        ipAddress: req ? req.ip : null,
        userAgent: req ? req.get('user-agent') : null
      }
    });
  } catch (error) {
    console.error('Failed to log operation:', error);
  }
};

const logLogin = async (userId, success = true, req = null) => {
  try {
    await prisma.loginLog.create({
      data: {
        userId,
        success,
        ipAddress: req ? req.ip : null,
        userAgent: req ? req.get('user-agent') : null
      }
    });
  } catch (error) {
    console.error('Failed to log login:', error);
  }
};

module.exports = { logOperation, logLogin };
