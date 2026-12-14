'use strict';
function createInsightController(svc) {
  return {
    narrative: () => ({ message: 'Threat landscape narrative retrieved.', data: svc.narrative() }),
    frameworks: () => ({ message: 'Frameworks retrieved.', data: svc.frameworks(), meta: { note: svc.frameworkNote() } }),
    frameworkMappings: () => ({ message: 'Framework mapping retrieved.', data: svc.frameworkMappings(), meta: { note: svc.frameworkMappingNote() } }),
  };
}
module.exports = { createInsightController };
