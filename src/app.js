const express = require('express');
const cors = require('cors');
const invoiceRoutes = require('./routes/invoice.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'up',
    service: 'ms-invoices-pdf',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/invoices', invoiceRoutes);

module.exports = app;
