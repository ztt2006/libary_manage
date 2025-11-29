const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Create review
exports.createReview = async (req, res) => {
  try {
    const { bookId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!bookId || !rating) {
      return res.status(400).json({ message: '请提供图书ID和评分' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: '评分必须在1-5之间' });
    }

    // Check if user has borrowed this book (including currently borrowing)
    const borrowRecord = await prisma.borrowRecord.findFirst({
      where: {
        userId,
        bookId: parseInt(bookId)
        // Allow all statuses: BORROWED, RETURNED, OVERDUE
      }
    });

    if (!borrowRecord) {
      return res.status(400).json({ message: '只能评论已借阅过的图书' });
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findUnique({
      where: {
        userId_bookId: {
          userId,
          bookId: parseInt(bookId)
        }
      }
    });

    if (existingReview) {
      return res.status(400).json({ message: '您已评论过该图书' });
    }

    const review = await prisma.review.create({
      data: {
        userId,
        bookId: parseInt(bookId),
        rating: parseInt(rating),
        comment
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        book: {
          select: {
            id: true,
            title: true
          }
        }
      }
    });

    res.status(201).json({
      message: '评论成功',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: '评论失败' });
  }
};

// Update review
exports.updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const review = await prisma.review.findUnique({
      where: { id: parseInt(id) }
    });

    if (!review) {
      return res.status(404).json({ message: '评论不存在' });
    }

    if (review.userId !== userId) {
      return res.status(403).json({ message: '无权修改此评论' });
    }

    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: '评分必须在1-5之间' });
    }

    const updatedReview = await prisma.review.update({
      where: { id: parseInt(id) },
      data: {
        ...(rating && { rating: parseInt(rating) }),
        ...(comment !== undefined && { comment })
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    });

    res.json({
      message: '评论更新成功',
      review: updatedReview
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: '更新评论失败' });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const review = await prisma.review.findUnique({
      where: { id: parseInt(id) }
    });

    if (!review) {
      return res.status(404).json({ message: '评论不存在' });
    }

    if (review.userId !== userId && !['ADMIN', 'LIBRARIAN'].includes(req.user.role)) {
      return res.status(403).json({ message: '无权删除此评论' });
    }

    await prisma.review.delete({
      where: { id: parseInt(id) }
    });

    res.json({ message: '评论删除成功' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: '删除评论失败' });
  }
};

// Get book reviews
exports.getBookReviews = async (req, res) => {
  try {
    const { bookId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { bookId: parseInt(bookId) },
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          user: {
            select: {
              id: true,
              name: true,
              avatar: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.review.count({ where: { bookId: parseInt(bookId) } })
    ]);

    res.json({
      reviews,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: '获取评论失败' });
  }
};
