const express = require('express');
const authRoutes = require('./routes/authRoutes');
const eventRoutes = require('./routes/eventRoutes');
const meRoutes = require('./routes/meRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.use(express.json());

app.use('/', authRoutes);        
app.use('/events', eventRoutes); 
app.use('/me', meRoutes);        

app.use(notFound);
app.use(errorHandler);

module.exports = app;
