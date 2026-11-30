const cds = require('@sap/cds');

/**
 * Custom Server Bootstrap
 * 1. Provides instant shortcuts (/fiori, /preview, /books) to launch the Fiori Elements UI
 * 2. Maps both URL styles (/odata/v4/browse and /browse)
 */
cds.on('bootstrap', (app) => {
  // Direct shortcut to Fiori Elements preview
  app.get(['/fiori', '/preview', '/books'], (req, res) => {
    res.redirect('/$fiori-preview/CatalogService/Books#preview-app');
  });

  // Map /odata/v4 prefix to base paths
  app.use((req, res, next) => {
    if (req.url.startsWith('/odata/v4/browse')) {
      req.url = req.url.replace('/odata/v4/browse', '/browse');
    } else if (req.url.startsWith('/odata/v4/admin')) {
      req.url = req.url.replace('/odata/v4/admin', '/admin');
    }
    next();
  });
});

module.exports = cds.server;
