const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Create reservation
exports.createReservation = async (req, res) => {
  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    if (!bookId) {
      return res.status(400).json({ message: '请提供图书ID' });
    }

    const book = await prisma.book.findUnique({
      where: { id: parseInt(bookId) }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    if (book.availableCopies > 0) {
      return res.status(400).json({ message: '该图书有可借副本，请直接借阅' });
    }

    // Check if already reserved
    const existingReservation = await prisma.reservation.findFirst({
      where: {
        userId,
        bookId: parseInt(bookId),
        status: 'PENDING'
      }
    });

    if (existingReservation) {
      return res.status(400).json({ message: '您已预约该图书' });
    }

    // Create reservation
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days to pick up

    const reservation = await prisma.reservation.create({
      data: {
        userId,
        bookId: parseInt(bookId),
        expiresAt,
        status: 'PENDING'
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

    res.status(201).json({
      message: '预约成功，图书归还时将通知您',
      reservation
    });
  } catch (error) {
    console.error('Create reservation error:', error);
    res.status(500).json({ message: '预约失败' });
  }
};

// Cancel reservation
exports.cancelReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const reservation = await prisma.reservation.findUnique({
      where: { id: parseInt(id) }
    });

    if (!reservation) {
      return res.status(404).json({ message: '预约不存在' });
    }

    if (reservation.userId !== userId && !['ADMIN', 'LIBRARIAN'].includes(req.user.role)) {
      return res.status(403).json({ message: '无权操作此预约' });
    }

    await prisma.reservation.update({
      where: { id: parseInt(id) },
      data: { status: 'CANCELLED' }
    });

    res.json({ message: '预约已取消' });
  } catch (error) {
    console.error('Cancel reservation error:', error);
    res.status(500).json({ message: '取消预约失败' });
  }
};

// Get my reservations
exports.getMyReservations = async (req, res) => {
  try {
    const userId = req.user.id;

    const reservations = await prisma.reservation.findMany({
      where: {
        userId,
        status: {
          in: ['PENDING', 'AVAILABLE']
        }
      },
      include: {
        book: true
      },
      orderBy: { reservedAt: 'desc' }
    });

    res.json(reservations);
  } catch (error) {
    console.error('Get my reservations error:', error);
    res.status(500).json({ message: '获取预约记录失败' });
  }
};

// Get all reservations (Admin)
exports.getAllReservations = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      ...(status && { status })
    };

    const [reservations, total] = await Promise.all([
      prisma.reservation.findMany({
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
        orderBy: { reservedAt: 'desc' }
      }),
      prisma.reservation.count({ where })
    ]);

    res.json({
      reservations,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get all reservations error:', error);
    res.status(500).json({ message: '获取预约记录失败' });
  }
};
