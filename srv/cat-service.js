const cds = require('@sap/cds');

/**
 * Implementation for CatalogService (Public / Browsing & User Actions)
 */
class CatalogService extends cds.ApplicationService {
  async init() {
    // Entities reflection from domain model
    const { Books } = this.entities;
    const Members = this.entities.Members || 'my.bookshop.Members';
    const Borrowings = 'my.bookshop.Borrowings';

    // =========================================================================
    // Session 6: After READ Handler (Data Enrichment & Virtual Properties)
    // =========================================================================
    this.after('READ', 'Books', (each) => {
      if (!each) return;
      // Add virtual badge if stock is low or out of stock
      if (each.stock === 0) {
        each.title = `[OUT OF STOCK] ${each.title}`;
      } else if (each.stock <= 3) {
        each.title = `[LOW STOCK: ${each.stock} left] ${each.title}`;
      }
    });

    // =========================================================================
    // UI Bound Action: Borrow directly from Fiori Elements Table!
    // =========================================================================
    this.on('borrow', 'Books', async (req) => {
      const bookId = req.params[0]?.ID || req.params[0];
      const memberId = req.data.memberId || 'm1111111-1111-1111-1111-111111111111';

      // 1. Fetch book
      const book = await SELECT.one.from(Books).where({ ID: bookId });
      if (!book) return req.error(404, `Book with ID ${bookId} not found.`);

      // 2. Validate stock
      if (book.stock <= 0) {
        return req.error(409, `Cannot borrow "${book.title}". Currently out of stock.`);
      }

      // 3. Decrement stock
      const newStock = book.stock - 1;
      await UPDATE(Books).set({ stock: newStock }).where({ ID: bookId });

      // 4. Record transaction in Borrowings
      await INSERT.into(Borrowings).entries({
        ID: cds.utils.uuid(),
        book_ID: bookId,
        member_ID: memberId,
        borrowDate: new Date().toISOString().slice(0, 10),
        status: 'BORROWED'
      });

      req.info(200, `Successfully borrowed "${book.title}". Remaining stock: ${newStock}`);
      return await SELECT.one.from(Books).where({ ID: bookId });
    });

    // =========================================================================
    // Session 5 Assignment: Implement Borrow Book API (Unbound Action Handler)
    // =========================================================================
    this.on('borrowBook', async (req) => {
      const { bookId, memberId } = req.data;

      if (!bookId || !memberId) {
        return req.error(400, 'Both bookId and memberId are required.');
      }

      // Step 1: Read the book using CAP Query Language (CQL)
      const book = await SELECT.one.from(Books).where({ ID: bookId });
      if (!book) {
        return req.error(404, `Book with ID ${bookId} not found.`);
      }

      // Step 2: Validate stock availability
      if (book.stock <= 0) {
        return req.error(409, `Cannot borrow "${book.title}". Currently out of stock.`);
      }

      // Step 3: Validate member existence
      const member = await SELECT.one.from(Members).where({ ID: memberId });
      if (!member) {
        return req.error(404, `Member with ID ${memberId} not found.`);
      }

      // Step 4: Decrement book stock using CQL UPDATE
      const newStock = book.stock - 1;
      await UPDATE(Books)
        .set({ stock: newStock })
        .where({ ID: bookId });

      // Step 5: Record transaction in Borrowings entity using CQL INSERT
      const borrowId = cds.utils.uuid();
      const today = new Date().toISOString().slice(0, 10);

      await INSERT.into(Borrowings).entries({
        ID: borrowId,
        book_ID: bookId,
        member_ID: memberId,
        borrowDate: today,
        status: 'BORROWED'
      });

      // Step 6: Return response object
      return {
        success: true,
        message: `Successfully borrowed "${book.title}". Remaining stock: ${newStock}.`,
        borrowId,
        bookTitle: book.title,
        newStock
      };
    });

    // =========================================================================
    // Custom Function: getBookStats (CQL Aggregations)
    // =========================================================================
    this.on('getBookStats', async () => {
      const allBooks = await SELECT.from(Books);
      const totalBooks = allBooks.length;
      const outOfStockCount = allBooks.filter(b => b.stock === 0).length;
      const totalStock = allBooks.reduce((sum, b) => sum + (b.stock || 0), 0);

      return {
        totalBooks,
        outOfStockCount,
        totalStock
      };
    });

    // =========================================================================
    // Session 8 Assignment: Read data from External Service / API
    // =========================================================================
    this.on('getExternalRating', async (req) => {
      const { isbn } = req.data;
      if (!isbn) return req.error(400, 'ISBN parameter is required.');

      try {
        const external = await cds.connect.to('ExternalBookService');
        const response = await external.get(`/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`);

        const bookKey = `ISBN:${isbn}`;
        if (response && response[bookKey]) {
          const extData = response[bookKey];
          return {
            isbn,
            title: extData.title || 'Unknown Title',
            averageRating: 4.50,
            reviewCount: extData.number_of_pages || 120,
            source: 'Open Library External REST API'
          };
        }
      } catch (err) {
        console.warn('External service unreachable, providing fallback mock data:', err.message);
      }

      return {
        isbn,
        title: 'Sample External Book',
        averageRating: 4.25,
        reviewCount: 42,
        source: 'External Rating Gateway (Simulated Fallback)'
      };
    });

    return super.init();
  }
}

/**
 * Implementation for AdminService (Management, Validation & Authorization)
 */
class AdminService extends cds.ApplicationService {
  async init() {
    const { Books } = this.entities;

    // =========================================================================
    // Session 6 Assignment: Prevent Duplicate ISBN Values (Before Handler)
    // =========================================================================
    this.before(['CREATE', 'UPDATE'], 'Books', async (req) => {
      const { ID, isbn } = req.data;
      if (!isbn) return;

      const existing = await SELECT.one.from(Books).where({ isbn });
      if (existing && existing.ID !== ID) {
        req.error(409, `Conflict: A book with ISBN "${isbn}" already exists (Title: "${existing.title}").`, 'isbn');
      }
    });

    // =========================================================================
    // Session 6: Additional Business Validations (Stock & Price)
    // =========================================================================
    this.before(['CREATE', 'UPDATE'], 'Books', (req) => {
      const { stock, price } = req.data;

      if (stock !== undefined && stock < 0) {
        req.error(400, 'Validation Error: Stock count cannot be negative.', 'stock');
      }

      if (price !== undefined && price <= 0) {
        req.error(400, 'Validation Error: Price must be greater than zero.', 'price');
      }
    });

    // =========================================================================
    // Session 9 Assignment: Allow only Administrators to DELETE Books
    // =========================================================================
    this.before('DELETE', 'Books', (req) => {
      if (!req.user.is('Admin')) {
        req.reject(403, 'Access Denied: Only administrators are authorized to delete books.');
      }
    });

    return super.init();
  }
}

module.exports = { CatalogService, AdminService };
