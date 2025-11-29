const { PrismaClient } = require('@prisma/client');
const { logOperation } = require('../utils/logger');

const prisma = new PrismaClient();

// Get all settings
exports.getAllSettings = async (req, res) => {
  try {
    const settings = await prisma.systemSetting.findMany();
    
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.key] = setting.value;
    });

    res.json(settingsObj);
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: '获取设置失败' });
  }
};

// Update settings
exports.updateSettings = async (req, res) => {
  try {
    const settings = req.body;
    console.log(settings);
    

    const updates = Object.entries(settings).map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) }
      })
    );

    await Promise.all(updates);

    await logOperation(req.user.id, 'UPDATE', 'SETTINGS', '更新系统设置', req);

    res.json({ message: '设置更新成功' });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ message: '更新设置失败' });
  }
};
