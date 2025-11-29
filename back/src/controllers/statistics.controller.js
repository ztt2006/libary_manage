const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Get overview statistics
exports.getOverview = async (req, res) => {
  try {
    const [
      totalBooks,
      totalUsers,
      activeBorrows,
      overdueBooks,
      totalBorrows,
      availableBooks
    ] = await Promise.all([
      prisma.book.count(),
      prisma.user.count({ where: { role: 'READER' } }),
      prisma.borrowRecord.count({ where: { status: 'BORROWED' } }),
      prisma.borrowRecord.count({
        where: {
          status: 'BORROWED',
          dueDate: { lt: new Date() }
        }
      }),
      prisma.borrowRecord.count(),
      prisma.book.aggregate({
        _sum: { availableCopies: true }
      })
    ]);

    res.json({
      totalBooks,
      totalUsers,
      activeBorrows,
      overdueBooks,
      totalBorrows,
      availableBooks: availableBooks._sum.availableCopies || 0
    });
  } catch (error) {
    console.error('Get overview error:', error);
    res.status(500).json({ message: '获取统计数据失败' });
  }
};

// Get popular books
exports.getPopularBooks = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const popularBooks = await prisma.book.findMany({
      take: parseInt(limit),
      include: {
        _count: {
          select: {
            borrowRecords: true
          }
        },
        reviews: {
          select: {
            rating: true
          }
        }
      },
      orderBy: {
        borrowRecords: {
          _count: 'desc'
        }
      }
    });

    const booksWithStats = popularBooks.map(book => {
      const avgRating = book.reviews.length > 0
        ? book.reviews.reduce((sum, r) => sum + r.rating, 0) / book.reviews.length
        : 0;
      
      const { reviews, ...bookData } = book;
      return {
        ...bookData,
        borrowCount: book._count.borrowRecords,
        avgRating: parseFloat(avgRating.toFixed(1))
      };
    });

    res.json(booksWithStats);
  } catch (error) {
    console.error('Get popular books error:', error);
    res.status(500).json({ message: '获取热门图书失败' });
  }
};

// Get borrow trends
exports.getBorrowTrends = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const borrows = await prisma.borrowRecord.groupBy({
      by: ['borrowDate'],
      where: {
        borrowDate: {
          gte: startDate
        }
      },
      _count: {
        id: true
      }
    });

    const returns = await prisma.borrowRecord.groupBy({
      by: ['returnDate'],
      where: {
        returnDate: {
          gte: startDate,
          not: null
        }
      },
      _count: {
        id: true
      }
    });

    // Format data by date
    const trends = {};
    borrows.forEach(item => {
      const date = item.borrowDate.toISOString().split('T')[0];
      if (!trends[date]) trends[date] = { borrows: 0, returns: 0 };
      trends[date].borrows = item._count.id;
    });

    returns.forEach(item => {
      const date = item.returnDate.toISOString().split('T')[0];
      if (!trends[date]) trends[date] = { borrows: 0, returns: 0 };
      trends[date].returns = item._count.id;
    });

    const result = Object.entries(trends).map(([date, data]) => ({
      date,
      ...data
    })).sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(result);
  } catch (error) {
    console.error('Get borrow trends error:', error);
    res.status(500).json({ message: '获取借阅趋势失败' });
  }
};

// Get user activity
exports.getUserActivity = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const activeUsers = await prisma.user.findMany({
      where: { role: 'READER' },
      take: parseInt(limit),
      include: {
        _count: {
          select: {
            borrowRecords: true
          }
        }
      },
      orderBy: {
        borrowRecords: {
          _count: 'desc'
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        _count: {
          select: {
            borrowRecords: true
          }
        }
      }
    });

    res.json(activeUsers);
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ message: '获取用户活动失败' });
  }
};
