const express = require('express');
const mountJBrixaUI = require('./src/mount');

const app = express();
app.set('view engine', 'ejs');

mountJBrixaUI(app);

// Anything the UI routes didn't handle
app.use((req, res) => res.status(404).render('pages/not-found', { title: 'Page not found · J-Brixa' }));

const PORT = process.env.PORT || 3000;
if (require.main === module) {
  app.listen(PORT, () => console.log(`J-Brixa UI running on http://localhost:${PORT}`));
}

module.exports = app;
