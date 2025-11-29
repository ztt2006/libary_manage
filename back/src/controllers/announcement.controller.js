const { PrismaClient } = require('@prisma/client');
const { logOperation } = require('../utils/logger');

const prisma = new PrismaClient();

// Get all announcements
exports.getAllAnnouncements = async (req, res) => {
  try {
    const { page = 1, limit = 10, isActive } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(isActive !== undefined && { isActive: isActive === 'true' })
    };

    const [announcements, total] = await Promise.all([
      prisma.announcement.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.announcement.count({ where })
    ]);

    res.json({
      announcements,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get announcements error:', error);
    res.status(500).json({ message: '获取公告失败' });
  }
};

// Get announcement by ID
exports.getAnnouncementById = async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await prisma.announcement.findUnique({
      where: { id: parseInt(id) }
    });

    if (!announcement) {
      return res.status(404).json({ message: '公告不存在' });
    }

    res.json(announcement);
  } catch (error) {
    console.error('Get announcement error:', error);
    res.status(500).json({ message: '获取公告失败' });
  }
};

// Create announcement
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, isActive = true } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: '请填写标题和内容' });
    }

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        isActive
      }
    });

    await logOperation(req.user.id, 'CREATE', 'ANNOUNCEMENT', `创建公告: ${title}`, req);

    res.status(201).json({
      message: '公告创建成功',
      announcement
    });
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ message: '创建公告失败' });
  }
};

// Update announcement
exports.updateAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, isActive } = req.body;

    const announcement = await prisma.announcement.update({
      where: { id: parseInt(id) },
      data: {
        ...(title && { title }),
        ...(content && { content }),
        ...(isActive !== undefined && { isActive })
      }
    });

    await logOperation(req.user.id, 'UPDATE', 'ANNOUNCEMENT', `更新公告: ${announcement.title}`, req);

    res.json({
      message: '公告更新成功',
      announcement
    });
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ message: '更新公告失败' });
  }
};

// Delete announcement
exports.deleteAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;

    const announcement = await prisma.announcement.findUnique({
      where: { id: parseInt(id) }
    });

    if (!announcement) {
      return res.status(404).json({ message: '公告不存在' });
    }

    await prisma.announcement.delete({
      where: { id: parseInt(id) }
    });

    await logOperation(req.user.id, 'DELETE', 'ANNOUNCEMENT', `删除公告: ${announcement.title}`, req);

    res.json({ message: '公告删除成功' });
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ message: '删除公告失败' });
  }
};
