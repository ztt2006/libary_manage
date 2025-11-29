const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { logOperation } = require('../utils/logger');

const prisma = new PrismaClient();

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(search && {
        OR: [
          { name: { contains: search } },
          { email: { contains: search } },
          { phone: { contains: search } }
        ]
      }),
      ...(role && { role })
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        select: {
          id: true,
          email: true,
          phone: true,
          name: true,
          role: true,
          avatar: true,
          isActive: true,
          createdAt: true,
          _count: {
            select: {
              borrowRecords: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: '获取用户列表失败' });
  }
};

// Get user by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        borrowRecords: {
          include: {
            book: true
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        },
        _count: {
          select: {
            borrowRecords: true,
            reservations: true,
            reviews: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: '获取用户信息失败' });
  }
};

// Create user
exports.createUser = async (req, res) => {
  try {
    const { email, phone, password, name, role } = req.body;

    if (!email || !password || !name || !role) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { phone: phone || undefined }
        ]
      }
    });

    if (existingUser) {
      return res.status(400).json({ message: '邮箱或手机号已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        phone,
        password: hashedPassword,
        name,
        role
      },
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        createdAt: true
      }
    });

    await logOperation(req.user.id, 'CREATE', 'USER', `创建用户: ${user.name}`, req);

    res.status(201).json({
      message: '用户创建成功',
      user
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: '创建用户失败' });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, phone, name, role, password } = req.body;

    const updateData = {
      ...(email && { email }),
      ...(phone && { phone }),
      ...(name && { name }),
      ...(role && { role })
    };

    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        email: true,
        phone: true,
        name: true,
        role: true,
        isActive: true
      }
    });

    await logOperation(req.user.id, 'UPDATE', 'USER', `更新用户: ${user.name}`, req);

    res.json({
      message: '用户更新成功',
      user
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: '更新用户失败' });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    await prisma.user.delete({
      where: { id: parseInt(id) }
    });

    await logOperation(req.user.id, 'DELETE', 'USER', `删除用户: ${user.name}`, req);

    res.json({ message: '用户删除成功' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: '删除用户失败' });
  }
};

// Toggle user status
exports.toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) }
    });

    if (!user) {
      return res.status(404).json({ message: '用户不存在' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { isActive: !user.isActive },
      select: {
        id: true,
        name: true,
        isActive: true
      }
    });

    await logOperation(
      req.user.id,
      'UPDATE',
      'USER',
      `${updatedUser.isActive ? '启用' : '禁用'}用户: ${updatedUser.name}`,
      req
    );

    res.json({
      message: `用户已${updatedUser.isActive ? '启用' : '禁用'}`,
      user: updatedUser
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: '操作失败' });
  }
};
