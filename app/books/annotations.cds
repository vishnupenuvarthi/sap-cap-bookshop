using CatalogService as service from '../../srv/cat-service';

/**
 * UI Annotations for CatalogService.Books
 * Drives the SAP Fiori Elements List Report and Object Page
 */
annotate service.Books with @(
  // 1. Header Information for List Report and Object Page
  UI.HeaderInfo : {
    TypeName       : 'Book',
    TypeNamePlural : 'Books',
    Title          : {
      $Type : 'UI.DataField',
      Value : title
    },
    Description    : {
      $Type : 'UI.DataField',
      Value : author.name
    }
  },

  // 2. Filter Bar (Selection Fields in List Report)
  UI.SelectionFields : [
    isbn,
    author_ID,
    price
  ],

  // 3. Columns & Actions for the List Report Table
  UI.LineItem : [
    // --- Direct UI Button to Borrow the Book! ---
    {
      $Type  : 'UI.DataFieldForAction',
      Action : 'CatalogService.borrow',
      Label  : 'Borrow Selected Book'
    },
    {
      $Type : 'UI.DataField',
      Label : 'Title',
      Value : title
    },
    {
      $Type : 'UI.DataField',
      Label : 'Book ID (UUID)',
      Value : ID
    },
    {
      $Type : 'UI.DataField',
      Label : 'Author',
      Value : author.name
    },
    {
      $Type : 'UI.DataField',
      Label : 'ISBN',
      Value : isbn
    },
    {
      $Type : 'UI.DataField',
      Label : 'Stock',
      Value : stock,
      Criticality : (stock > 5 ? 3 : (stock > 0 ? 2 : 1)) // 3: Green, 2: Orange, 1: Red
    },
    {
      $Type : 'UI.DataField',
      Label : 'Price',
      Value : price
    },
    {
      $Type : 'UI.DataField',
      Label : 'Currency',
      Value : currency
    }
  ],

  // 4. Object Page Facets (Sections)
  UI.Facets : [
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'GeneralInformationFacet',
      Label  : 'General Information',
      Target : '@UI.FieldGroup#GeneralInformation'
    },
    {
      $Type  : 'UI.ReferenceFacet',
      ID     : 'ReviewsFacet',
      Label  : 'Customer Reviews',
      Target : 'reviews/@UI.LineItem'
    }
  ],

  // 5. Field Group for General Information Section
  UI.FieldGroup #GeneralInformation : {
    $Type : 'UI.FieldGroupType',
    Data  : [
      { $Type : 'UI.DataField', Label : 'Book ID (UUID)', Value : ID },
      { $Type : 'UI.DataField', Label : 'Title', Value : title },
      { $Type : 'UI.DataField', Label : 'ISBN', Value : isbn },
      { $Type : 'UI.DataField', Label : 'Author', Value : author_ID },
      { $Type : 'UI.DataField', Label : 'Description', Value : descr },
      { $Type : 'UI.DataField', Label : 'Stock', Value : stock },
      { $Type : 'UI.DataField', Label : 'Price', Value : price },
      { $Type : 'UI.DataField', Label : 'Currency', Value : currency }
    ]
  }
);

/**
 * Value Help (Dropdown selection) for Author
 */
annotate service.Books with {
  author @(
    Common.ValueList : {
      $Type          : 'Common.ValueListType',
      CollectionPath : 'Authors',
      Parameters     : [
        {
          $Type             : 'Common.ValueListParameterInOut',
          LocalDataProperty : author_ID,
          ValueListProperty : 'ID'
        },
        {
          $Type             : 'Common.ValueListParameterDisplayOnly',
          ValueListProperty : 'name'
        }
      ]
    }
  );
};

/**
 * LineItem Columns for Reviews Table inside Book Object Page
 */
annotate service.Reviews with @(
  UI.LineItem : [
    {
      $Type : 'UI.DataField',
      Label : 'Rating (1-5)',
      Value : rating
    },
    {
      $Type : 'UI.DataField',
      Label : 'Review Title',
      Value : title
    },
    {
      $Type : 'UI.DataField',
      Label : 'Customer Comment',
      Value : comment
    }
  ]
);
