// Vercel entry: every request (pages and API) goes through the same handler the local server uses.
module.exports = require('../server').handler;
