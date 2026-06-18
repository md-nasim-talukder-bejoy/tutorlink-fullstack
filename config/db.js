// config/db.js
const mysql = require('mysql2');

// Create a connection pool to manage multiple database connections efficiently
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10, // Max number of concurrent connections in the pool
    queueLimit: 0
});

// Convert the pool to use promises (Allows us to use clean Async/Await syntax)
const db = pool.promise();

// Check if the database connection works when server starts
pool.getConnection((err, connection) => {
    if (err) {
        console.error('Database connection failed: ' + err.message);
    } else {
        console.log('Successfully connected to MySQL Database via Connection Pooling!');
        connection.release(); // Return the connection back to the pool
    }
});

module.exports = db;