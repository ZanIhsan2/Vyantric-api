'use strict';
function createHealthController(db) {
  return {
    health() {
      db.prepare('SELECT 1').get();
      return { message: 'OK', data: { status: 'up', uptime_seconds: Math.round(process.uptime()), timestamp: new Date().toISOString() } };
    },
  };
}
module.exports = { createHealthController };
