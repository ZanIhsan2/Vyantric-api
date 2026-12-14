'use strict';

const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const PHONE_RE = /^\+?[0-9][0-9\s\-().]{5,19}$/;
const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const MAX_ENDPOINTS = 1_000_000;
const MAX_SITES = 1_000;

const STATUSES = ['new', 'contacted', 'scheduled', 'closed'];

/**
 * Validasi body POST /api/assessments.
 * @param {object} input  body JSON
 * @param {{industries:string[], packages:string[], deploymentModels:string[]}} allowed enum dari katalog DB
 * @returns {{ value: object, errors: {field:string, message:string}[] }}
 */
function validateAssessment(input, allowed) {
  const errors = [];
  const value = {};
  const fail = (field, message) => errors.push({ field, message });

  const text = (field, { required = false, min = 0, max = 255, label = field } = {}) => {
    const raw = input[field];
    if (raw === undefined || raw === null || (typeof raw === 'string' && raw.trim() === '')) {
      if (required) fail(field, `${label} is required.`);
      value[field] = null;
      return;
    }
    if (typeof raw !== 'string') return fail(field, `${label} must be a string.`);
    const s = raw.trim().replace(/[ \t]+/g, ' ');
    if (CONTROL_CHARS_RE.test(s)) return fail(field, `${label} contains invalid characters.`);
    if (s.length < min) return fail(field, `${label} must be at least ${min} characters.`);
    if (s.length > max) return fail(field, `${label} must be at most ${max} characters.`);
    value[field] = s;
  };

  const integer = (field, { required = false, min = 1, max, label = field, fallback = null } = {}) => {
    const raw = input[field];
    if (raw === undefined || raw === null || raw === '') {
      if (required) fail(field, `${label} is required.`);
      value[field] = fallback;
      return;
    }
    const n = typeof raw === 'number' ? raw : (typeof raw === 'string' && /^\d+$/.test(raw.trim()) ? Number(raw.trim()) : NaN);
    if (!Number.isInteger(n)) return fail(field, `${label} must be a whole number.`);
    if (n < min || n > max) return fail(field, `${label} must be between ${min} and ${max.toLocaleString('en-US')}.`);
    value[field] = n;
  };

  const choice = (field, options, { required = false, label = field, fallback = null } = {}) => {
    const raw = input[field];
    if (raw === undefined || raw === null || raw === '') {
      if (required) fail(field, `${label} is required.`);
      value[field] = fallback;
      return;
    }
    if (typeof raw !== 'string' || !options.includes(raw.trim().toLowerCase())) {
      return fail(field, `${label} must be one of: ${options.join(', ')}.`);
    }
    value[field] = raw.trim().toLowerCase();
  };

  text('full_name', { required: true, min: 2, max: 100, label: 'Full name' });
  text('email', { required: true, max: 254, label: 'Email' });
  if (value.email) {
    value.email = value.email.toLowerCase();
    if (!EMAIL_RE.test(value.email)) { fail('email', 'Email must be a valid email address.'); }
  }
  text('phone', { max: 20, label: 'Phone' });
  if (value.phone && !PHONE_RE.test(value.phone)) fail('phone', 'Phone must be a valid phone number (digits, spaces, +, -, parentheses; 6–20 chars).');
  text('company_name', { required: true, min: 2, max: 150, label: 'Company name' });
  text('job_title', { max: 100, label: 'Job title' });
  choice('industry', allowed.industries, { required: true, label: 'Industry' });
  integer('endpoint_count', { required: true, min: 1, max: MAX_ENDPOINTS, label: 'Endpoint count' });
  integer('site_count', { min: 1, max: MAX_SITES, label: 'Site count', fallback: 1 });
  choice('interested_package', allowed.packages, { label: 'Interested package', fallback: 'not_sure' });
  choice('deployment_model', allowed.deploymentModels, { label: 'Deployment model' });
  text('message', { required: true, min: 10, max: 2000, label: 'Message' });

  if (input.privacy_consent !== true) {
    fail('privacy_consent', 'You must consent to the processing of your personal data (privacy_consent must be true).');
  }
  value.privacy_consent = input.privacy_consent === true;

  return { value, errors };
}

/** Validasi query GET /api/assessments */
function validateListQuery(query, allowed) {
  const errors = [];
  const fail = (field, message) => errors.push({ field, message });
  const num = (field, def, min, max) => {
    if (query[field] === undefined || query[field] === '') return def;
    const n = /^\d+$/.test(query[field]) ? Number(query[field]) : NaN;
    if (!Number.isInteger(n) || n < min || n > max) { fail(field, `${field} must be an integer between ${min} and ${max}.`); return def; }
    return n;
  };
  const page = num('page', 1, 1, 1_000_000);
  const perPage = num('per_page', 20, 1, 100);
  const status = query.status || null;
  if (status && !STATUSES.includes(status)) fail('status', `status must be one of: ${STATUSES.join(', ')}.`);
  const industry = query.industry || null;
  if (industry && !allowed.industries.includes(industry)) fail('industry', `industry must be one of: ${allowed.industries.join(', ')}.`);
  const search = query.search ? String(query.search).trim().slice(0, 100) : null;
  return { value: { page, perPage, status, industry, search }, errors };
}

module.exports = { validateAssessment, validateListQuery, STATUSES };
