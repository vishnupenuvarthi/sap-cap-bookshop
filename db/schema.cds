namespace my.bookshop;

using { cuid, managed } from '@sap/cds/common';

/**
 * Entity: Authors
 * Demonstrates 1-to-N Association with Books.
 */
entity Authors : managed {
  key ID           : UUID;
  name             : String(111) @mandatory;
  dateOfBirth      : Date;
  dateOfDeath      : Date;
  placeOfBirth     : String(100);
  bio              : String(1000);
  books            : Association to many Books on books.author = $self;
}

/**
 * Entity: Books
 * Demonstrates:
 * - Association to Author (Many Books to 1 Author)
 * - Composition of Reviews (Book owns its Reviews lifecycle)
 * - Managed aspect (auto-managed createdAt, createdBy, modifiedAt, modifiedBy)
 */
entity Books : managed {
  key ID           : UUID;
  title            : String(255) @mandatory;
  descr            : String(1000);
  isbn             : String(20) @mandatory;
  stock            : Integer default 0;
  price            : Decimal(9, 2);
  currency         : String(3) default 'USD';
  author           : Association to Authors;
  reviews          : Composition of many Reviews on reviews.book = $self;
}

/**
 * Entity: Reviews
 * Demonstrates Composition child entity (cascades on Book delete).
 */
entity Reviews : managed {
  key ID           : UUID;
  book             : Association to Books;
  rating           : Integer @assert.range: [1, 5];
  title            : String(100);
  comment          : String(1000);
}

/**
 * Entity: Members
 * Represents library members who borrow books.
 */
entity Members : managed {
  key ID           : UUID;
  name             : String(100) @mandatory;
  email            : String(255) @mandatory;
  phone            : String(20);
  joinDate         : Date;
  borrowings       : Association to many Borrowings on borrowings.member = $self;
}

/**
 * Entity: Borrowings
 * Junction/Transaction entity capturing borrow actions (Session 5).
 */
entity Borrowings : managed {
  key ID           : UUID;
  book             : Association to Books;
  member           : Association to Members;
  borrowDate       : Date;
  returnDate       : Date;
  status           : String(20) enum { BORROWED; RETURNED; OVERDUE; } default 'BORROWED';
}
