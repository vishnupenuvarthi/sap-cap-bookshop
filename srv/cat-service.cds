using { my.bookshop as my } from '../db/schema';

/**
 * Service 1: CatalogService
 * Path: /browse
 * Publicly browsable service for book discovery, borrowing, and reviews.
 */
service CatalogService @(path: '/browse') {

  entity Books as projection on my.Books {
    *,
    author.name as authorName
  } excluding { createdBy, modifiedBy }
  actions {
    // Bound action: clickable directly as a button in Fiori UI!
    action borrow() returns Books;
  };

  @readonly
  entity Authors as projection on my.Authors;

  @readonly
  entity Reviews as projection on my.Reviews;

  @readonly
  entity Members as projection on my.Members;

  /**
   * Action: borrowBook (Session 5 Assignment)
   * Unbound action taking bookId and memberId.
   */
  action borrowBook(bookId: UUID, memberId: UUID) returns {
    success    : Boolean;
    message    : String;
    borrowId   : UUID;
    bookTitle  : String;
    newStock   : Integer;
  };

  /**
   * Function: getBookStats (Read-only custom query)
   */
  function getBookStats() returns {
    totalBooks      : Integer;
    outOfStockCount : Integer;
    totalStock      : Integer;
  };

  /**
   * Function: getExternalRating (Session 8 Assignment)
   * Fetches ratings from an external REST API.
   */
  function getExternalRating(isbn: String) returns {
    isbn          : String;
    title         : String;
    averageRating : Decimal(3, 2);
    reviewCount   : Integer;
    source        : String;
  };
}

/**
 * Service 2: AdminService (Session 4 & Session 9)
 * Path: /admin
 * Protected service with Role-Based Access Control (RBAC).
 */
service AdminService @(path: '/admin', requires: 'authenticated-user') {

  @restrict: [
    { grant: ['READ', 'CREATE', 'UPDATE'], to: 'Member' },
    { grant: '*', to: 'Admin' }
  ]
  entity Books as projection on my.Books;

  @restrict: [
    { grant: 'READ', to: 'Member' },
    { grant: '*', to: 'Admin' }
  ]
  entity Authors as projection on my.Authors;

  @restrict: [
    { grant: 'READ', to: 'Member' },
    { grant: '*', to: 'Admin' }
  ]
  entity Members as projection on my.Members;

  @restrict: [
    { grant: 'READ', to: 'Member' },
    { grant: '*', to: 'Admin' }
  ]
  entity Borrowings as projection on my.Borrowings;

  @restrict: [
    { grant: 'READ', to: 'Member' },
    { grant: '*', to: 'Admin' }
  ]
  entity Reviews as projection on my.Reviews;
}
