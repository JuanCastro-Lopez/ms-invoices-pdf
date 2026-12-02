require('dotenv').config();

const app = require('./src/app');

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.info(`ms-invoices-pdf escuchando en el puerto ${port}`);
});
