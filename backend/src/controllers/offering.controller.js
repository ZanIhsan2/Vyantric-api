'use strict';
function createOfferingController(svc) {
  return {
    packages: () => ({ message: 'Service packages retrieved.', data: svc.packages(), meta: { note: svc.packagesNote() } }),
    package: (ctx) => ({ message: 'Service package retrieved.', data: svc.packageBySlug(ctx.params.slug), meta: { note: svc.packagesNote() } }),
    addOns: () => ({ message: 'Add-ons retrieved.', data: svc.addOns(), meta: { note: svc.addOnsNote() } }),
    commercialTerms: () => ({ message: 'Commercial terms retrieved.', data: svc.commercialTerms() }),
    sla: () => ({ message: 'SLA commitments retrieved.', data: svc.sla(), meta: { note: svc.slaNote() } }),
  };
}
module.exports = { createOfferingController };
