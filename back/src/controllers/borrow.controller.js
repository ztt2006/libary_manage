const { PrismaClient } = require('@prisma/client');
const { logOperation } = require('../utils/logger');

const prisma = new PrismaClient();

// Borrow book
exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: '请提供图书ID' });
    }

    // Check if book exists and available
    const book = await prisma.book.findUnique({
      where: { id: parseInt(bookId) }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: '该图书暂无可借副本' });
    }

    // Check user's current borrows
    const currentBorrows = await prisma.borrowRecord.count({
      where: {
        userId,
        status: 'BORROWED'
      }
    });

    // Get max borrow books from system settings
    const maxBorrowSetting = await prisma.systemSetting.findUnique({
      where: { key: 'MAX_BORROW_BOOKS' }
    });
    const maxBorrows = parseInt(maxBorrowSetting?.value) || 5;
    
    if (currentBorrows >= maxBorrows) {
      return res.status(400).json({ message: `最多同时借阅${maxBorrows}本图书` });
    }

    // Check for overdue books
    const overdueBooks = await prisma.borrowRecord.findFirst({
      where: {
        userId,
        status: 'BORROWED',
        dueDate: {
          lt: new Date()
        }
      }
    });

    if (overdueBooks) {
      return res.status(400).json({ message: '您有逾期未还的图书，请先归还' });
    }

    // Check if already borrowed this book
    const existingBorrow = await prisma.borrowRecord.findFirst({
      where: {
        userId,
        bookId: parseInt(bookId),
        status: 'BORROWED'
      }
    });

    if (existingBorrow) {
      return res.status(400).json({ message: '您已借阅该图书' });
    }

    // Get borrow days from system settings
    const borrowDaysSetting = await prisma.systemSetting.findUnique({
      where: { key: 'DEFAULT_BORROW_DAYS' }
    });
    const borrowDays = parseInt(borrowDaysSetting?.value) || 30;
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + borrowDays);

    const borrowRecord = await prisma.$transaction(async (tx) => {
      // Create borrow record
      const record = await tx.borrowRecord.create({
        data: {
          userId,
          bookId: parseInt(bookId),
          dueDate,
          status: 'BORROWED'
        },
        include: {
          book: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      // Update book available copies
      await tx.book.update({
        where: { id: parseInt(bookId) },
        data: {
          availableCopies: {
            decrement: 1
          }
        }
      });

      return record;
    });

    res.status(201).json({
      message: '借阅成功',
      borrowRecord
    });
  } catch (error) {
    console.error('Borrow book error:', error);
    res.status(500).json({ message: '借阅失败' });
  }
};

// Return book
exports.returnBook = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const borrowRecord = await prisma.borrowRecord.findUnique({
      where: { id: parseInt(id) },
      include: { book: true }
    });

    if (!borrowRecord) {
      return res.status(404).json({ message: '借阅记录不存在' });
    }

    if (borrowRecord.userId !== userId && !['ADMIN', 'LIBRARIAN'].includes(req.user.role)) {
      return res.status(403).json({ message: '无权操作此借阅记录' });
    }

    if (borrowRecord.status !== 'BORROWED') {
      return res.status(400).json({ message: '该图书已归还' });
    }

    // Calculate overdue fee
    const now = new Date();
    let overdueFee = 0;
    let status = 'RETURNED';

    if (now > borrowRecord.dueDate) {
      const overdueDays = Math.ceil((now - borrowRecord.dueDate) / (1000 * 60 * 60 * 24));
      
      // Get overdue fee from system settings
      const overdueFeePerDaySetting = await prisma.systemSetting.findUnique({
        where: { key: 'OVERDUE_FEE_PER_DAY' }
      });
      const feePerDay = parseFloat(overdueFeePerDaySetting?.value) || 1;
      
      overdueFee = overdueDays * feePerDay;
      status = 'OVERDUE';
    }

    const updatedRecord = await prisma.$transaction(async (tx) => {
      // Update borrow record
      const record = await tx.borrowRecord.update({
        where: { id: parseInt(id) },
        data: {
          returnDate: now,
          status,
          overdueFee
        },
        include: {
          book: true,
          user: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      // Update book available copies
      await tx.book.update({
        where: { id: borrowRecord.bookId },
        data: {
          availableCopies: {
            increment: 1
          }
        }
      });

      // Check for reservations and notify
      const reservation = await tx.reservation.findFirst({
        where: {
          bookId: borrowRecord.bookId,
          status: 'PENDING'
        },
        orderBy: { reservedAt: 'asc' }
      });

      if (reservation) {
        await tx.reservation.update({
          where: { id: reservation.id },
          data: {
            status: 'AVAILABLE',
            notifiedAt: now
          }
        });
        // TODO: Send notification to user
      }

      return record;
    });

    await logOperation(
      req.user.id,
      'RETURN',
      'BORROW',
      `归还图书: ${borrowRecord.book.title}${overdueFee > 0 ? ` (逾期费用: ¥${overdueFee})` : ''}`,
      req
    );

    res.json({
      message: overdueFee > 0 ? `归还成功，逾期费用: ¥${overdueFee}` : '归还成功',
      borrowRecord: updatedRecord,
      overdueFee
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: '归还失败' });
  }
};

// Renew book
exports.renewBook = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const borrowRecord = await prisma.borrowRecord.findUnique({
      where: { id: parseInt(id) },
      include: { book: true }
    });

    if (!borrowRecord) {
      return res.status(404).json({ message: '借阅记录不存在' });
    }

    if (borrowRecord.userId !== userId) {
      return res.status(403).json({ message: '无权操作此借阅记录' });
    }

    if (borrowRecord.status !== 'BORROWED') {
      return res.status(400).json({ message: '只能续借未归还的图书' });
    }

    // Get max renew times from system settings
    const maxRenewSetting = await prisma.systemSetting.findUnique({
      where: { key: 'MAX_RENEW_TIMES' }
    });
    const maxRenewTimes = parseInt(maxRenewSetting?.value) || 2;
    
    if (borrowRecord.renewCount >= maxRenewTimes) {
      return res.status(400).json({ message: `已达到最大续借次数（${maxRenewTimes}次）` });
    }

    // Check if book is reserved by others
    const reservation = await prisma.reservation.findFirst({
      where: {
        bookId: borrowRecord.bookId,
        status: 'PENDING'
      }
    });

    if (reservation) {
      return res.status(400).json({ message: '该图书已被预约，无法续借' });
    }

    // Get borrow days from system settings
    const borrowDaysSetting = await prisma.systemSetting.findUnique({
      where: { key: 'DEFAULT_BORROW_DAYS' }
    });
    const borrowDays = parseInt(borrowDaysSetting?.value) || 30;
    
    // Extend due date
    const newDueDate = new Date(borrowRecord.dueDate);
    newDueDate.setDate(newDueDate.getDate() + borrowDays);

    const updatedRecord = await prisma.borrowRecord.update({
      where: { id: parseInt(id) },
      data: {
        dueDate: newDueDate,
        renewCount: {
          increment: 1
        }
      },
      include: {
        book: true,
        user: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    res.json({
      message: '续借成功',
      borrowRecord: updatedRecord
    });
  } catch (error) {
    console.error('Renew book error:', error);
    res.status(500).json({ message: '续借失败' });
  }
};

// Get my current borrows
exports.getMyBorrows = async (req, res) => {
  try {
    const userId = req.user.id;

    const borrows = await prisma.borrowRecord.findMany({
      where: {
        userId,
        status: 'BORROWED'
      },
      include: {
        book: true
      },
      orderBy: { dueDate: 'asc' }
    });

    res.json(borrows);
  } catch (error) {
    console.error('Get my borrows error:', error);
    res.status(500).json({ message: '获取借阅记录失败' });
  }
};

// Get my borrow history
exports.getMyHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      prisma.borrowRecord.findMany({
        where: { userId },
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          book: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.borrowRecord.count({ where: { userId } })
    ]);

    res.json({
      records,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: '获取历史记录失败' });
  }
};

// Get all borrow records (Admin)
exports.getAllBorrows = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, userId, bookId } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status }),
      ...(userId && { userId: parseInt(userId) }),
      ...(bookId && { bookId: parseInt(bookId) })
    };

    const [records, total] = await Promise.all([
      prisma.borrowRecord.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          book: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.borrowRecord.count({ where })
    ]);

    res.json({
      records,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get all borrows error:', error);
    res.status(500).json({ message: '获取借阅记录失败' });
  }
};

// Get borrow by ID (Admin)
exports.getBorrowById = async (req, res) => {
  try {
    const { id } = req.params;

    const record = await prisma.borrowRecord.findUnique({
      where: { id: parseInt(id) },
      include: {
        book: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    if (!record) {
      return res.status(404).json({ message: '借阅记录不存在' });
    }

    res.json(record);
  } catch (error) {
    console.error('Get borrow error:', error);
    res.status(500).json({ message: '获取借阅记录失败' });
  }
};
