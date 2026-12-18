const crypto = require('crypto');
exports('hmacSha256', (key, msg) => crypto.createHmac('sha256', key).update(msg).digest('hex'));
