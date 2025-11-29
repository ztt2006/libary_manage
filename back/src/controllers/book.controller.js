const { PrismaClient } = require('@prisma/client');
const { logOperation } = require('../utils/logger');

const prisma = new PrismaClient();

// Get all books
exports.getAllBooks = async (req, res) => {
  try {
    const { page = 1, limit = 12, search, category, author, publisher } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user?.id; // Get current user ID if authenticated

    const where = {
      ...(search && {
        OR: [
          { title: { contains: search } },
          { author: { contains: search } },
          { isbn: { contains: search } }
        ]
      }),
      ...(category && { category }),
      ...(author && { author: { contains: author } }),
      ...(publisher && { publisher: { contains: publisher } })
    };

    const [books, total] = await Promise.all([
      prisma.book.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        include: {
          reviews: {
            select: {
              rating: true
            }
          },
          _count: {
            select: {
              borrowRecords: true,
              reviews: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.book.count({ where })
    ]);

    // Get user's borrowed books if authenticated
    let userBorrowedBookIds = [];
    if (userId) {
      const userBorrows = await prisma.borrowRecord.findMany({
        where: {
          userId: userId,
          status: 'BORROWED'
        },
        select: {
          bookId: true
        }
      });
      userBorrowedBookIds = userBorrows.map(b => b.bookId);
    }

    // Calculate average rating for each book and add borrow status
    const booksWithRating = books.map(book => {
      const avgRating = book.reviews.length > 0
        ? book.reviews.reduce((sum, r) => sum + r.rating, 0) / book.reviews.length
        : 0;
      
      const { reviews, ...bookData } = book;
      return {
        ...bookData,
        avgRating: parseFloat(avgRating.toFixed(1)),
        reviewCount: book._count.reviews,
        isBorrowedByUser: userBorrowedBookIds.includes(book.id)
      };
    });

    res.json({
      books: booksWithRating,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: '获取图书列表失败' });
  }
};

// Get book by ID
exports.getBookById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // Get current user ID if authenticated

    const book = await prisma.book.findUnique({
      where: { id: parseInt(id) },
      include: {
        reviews: {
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
        },
        borrowRecords: {
          where: {
            status: 'BORROWED'
          },
          select: {
            id: true,
            dueDate: true
          },
          orderBy: { dueDate: 'asc' }
        },
        _count: {
          select: {
            borrowRecords: true,
            reservations: true
          }
        }
      }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    const avgRating = book.reviews.length > 0
      ? book.reviews.reduce((sum, r) => sum + r.rating, 0) / book.reviews.length
      : 0;

    // Check if current user has borrowed this book
    let isBorrowedByUser = false;
    let canReview = false;
    let hasReviewed = false;
    
    if (userId) {
      // Check if currently borrowing
      const userBorrowRecord = await prisma.borrowRecord.findFirst({
        where: {
          bookId: parseInt(id),
          userId: userId,
          status: 'BORROWED'
        }
      });
      isBorrowedByUser = !!userBorrowRecord;
      
      // Check if ever borrowed (can review if borrowed before)
      const hasBorrowedBefore = await prisma.borrowRecord.findFirst({
        where: {
          bookId: parseInt(id),
          userId: userId
        }
      });
      canReview = !!hasBorrowedBefore;
      
      // Check if already reviewed
      const existingReview = await prisma.review.findUnique({
        where: {
          userId_bookId: {
            userId,
            bookId: parseInt(id)
          }
        }
      });
      hasReviewed = !!existingReview;
    }

    res.json({
      ...book,
      avgRating: parseFloat(avgRating.toFixed(1)),
      borrowCount: book._count.borrowRecords,
      isBorrowedByUser,
      canReview,
      hasReviewed
    });
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: '获取图书信息失败' });
  }
};

// Create book
exports.createBook = async (req, res) => {
  try {
    const { isbn, title, author, publisher, category, price, totalCopies, description, publishDate } = req.body;

    if (!isbn || !title || !author || !publisher || !category || !price) {
      return res.status(400).json({ message: '请填写所有必填字段' });
    }

    const existingBook = await prisma.book.findUnique({
      where: { isbn }
    });

    if (existingBook) {
      return res.status(400).json({ message: 'ISBN已存在' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : null;
    const copies = parseInt(totalCopies) || 1;

    const book = await prisma.book.create({
      data: {
        isbn,
        title,
        author,
        publisher,
        category,
        price: parseFloat(price),
        totalCopies: copies,
        availableCopies: copies,
        coverImage,
        description,
        publishDate: publishDate ? new Date(publishDate) : null
      }
    });

    await logOperation(req.user.id, 'CREATE', 'BOOK', `创建图书: ${book.title}`, req);

    res.status(201).json({
      message: '图书创建成功',
      book
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: '创建图书失败' });
  }
};

// Update book
exports.updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, publisher, category, price, totalCopies, description, publishDate } = req.body;

    const book = await prisma.book.findUnique({
      where: { id: parseInt(id) }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    const coverImage = req.file ? `/uploads/${req.file.filename}` : book.coverImage;

    const updateData = {
      ...(title && { title }),
      ...(author && { author }),
      ...(publisher && { publisher }),
      ...(category && { category }),
      ...(price && { price: parseFloat(price) }),
      ...(description !== undefined && { description }),
      ...(publishDate && { publishDate: new Date(publishDate) }),
      ...(coverImage && { coverImage })
    };

    // Handle total copies change
    if (totalCopies) {
      const newTotal = parseInt(totalCopies);
      const difference = newTotal - book.totalCopies;
      updateData.totalCopies = newTotal;
      updateData.availableCopies = book.availableCopies + difference;
    }

    const updatedBook = await prisma.book.update({
      where: { id: parseInt(id) },
      data: updateData
    });

    await logOperation(req.user.id, 'UPDATE', 'BOOK', `更新图书: ${updatedBook.title}`, req);

    res.json({
      message: '图书更新成功',
      book: updatedBook
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: '更新图书失败' });
  }
};

// Delete book
exports.deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await prisma.book.findUnique({
      where: { id: parseInt(id) },
      include: {
        borrowRecords: {
          where: {
            status: 'BORROWED'
          }
        }
      }
    });

    if (!book) {
      return res.status(404).json({ message: '图书不存在' });
    }

    if (book.borrowRecords.length > 0) {
      return res.status(400).json({ message: '该图书有未归还的借阅记录，无法删除' });
    }

    await prisma.book.delete({
      where: { id: parseInt(id) }
    });

    await logOperation(req.user.id, 'DELETE', 'BOOK', `删除图书: ${book.title}`, req);

    res.json({ message: '图书删除成功' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: '删除图书失败' });
  }
};
