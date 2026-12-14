'use strict';
function createAssessmentController(svc) {
  return {
    options: () => ({ message: 'Assessment form options retrieved.', data: svc.options() }),
    create: (ctx) => ({
      status: 201,
      message: 'Your Cyber Resilience Assessment request has been received. Our team will contact you shortly.',
      data: svc.create(ctx.body),
    }),
    list: (ctx) => {
      const { rows, meta } = svc.list(ctx.query);
      return { message: 'Assessment requests retrieved.', data: rows, meta };
    },
    show: (ctx) => ({ message: 'Assessment request retrieved.', data: svc.get(ctx.params.id) }),
  };
}
module.exports = { createAssessmentController };
