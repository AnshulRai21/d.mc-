const fs = require('fs');
const path = require('path');

const logger = {
  info: (message, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'INFO',
      message,
      ...meta
    };
    console.log(JSON.stringify(logEntry));
  },
  
  error: (message, error = null, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'ERROR',
      message,
      error: error ? error.message : null,
      stack: error ? error.stack : null,
      ...meta
    };
    console.error(JSON.stringify(logEntry));
  },

  payment: (message, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'PAYMENT',
      message,
      ...meta
    };
    console.log(JSON.stringify(logEntry));
  },

  audit: (message, meta = {}) => {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level: 'AUDIT',
      message,
      ...meta
    };
    console.log(JSON.stringify(logEntry));
  }
};

module.exports = logger;
