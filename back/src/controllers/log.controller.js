const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get operation logs
exports.getOperationLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, userId, action } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(userId && { userId: parseInt(userId) }),
      ...(action && { action })
    };

    const [logs, total] = await Promise.all([
      prisma.operationLog.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.operationLog.count({ where })
    ]);

    res.json({
      logs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get operation logs error:', error);
    res.status(500).json({ message: '获取操作日志失败' });
  }
};

// Get login logs
exports.getLoginLogs = async (req, res) => {
  try {
    const { page = 1, limit = 20, userId } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(userId && { userId: parseInt(userId) })
    };

    const [logs, total] = await Promise.all([
      prisma.loginLog.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.loginLog.count({ where })
    ]);

    res.json({
      logs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get login logs error:', error);
    res.status(500).json({ message: '获取登录日志失败' });
  }
};
