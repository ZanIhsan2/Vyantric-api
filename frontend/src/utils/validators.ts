import type { AssessmentOptionsData, AssessmentPayload } from '../types/api';

// Disinkronkan 1:1 dengan src/validators/assessment.validator.js di vyantric-api
export const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
export const PHONE_RE = /^\+?[0-9][0-9\s\-().]{5,19}$/;
// eslint-disable-next-line no-control-regex
export const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

export const DEFAULT_LIMITS = {
  MAX_ENDPOINTS: 1_000_000,
  MAX_SITES: 1_000,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 2000,
};

export interface AssessmentFormValues {
  full_name: string;
  email: string;
  phone: string;
  company_name: string;
  job_title: string;
  industry: string;
  endpoint_count: string;
  site_count: string;
  interested_package: string;
  deployment_model: string;
  message: string;
  privacy_consent: boolean;
}

export type AssessmentFieldErrors = Partial<Record<keyof AssessmentFormValues, string>>;

function normalizeText(raw: string): string {
  return raw.trim().replace(/[ \t]+/g, ' ');
}

export function validateAssessmentForm(
  values: AssessmentFormValues,
  options?: AssessmentOptionsData | null,
): { valid: boolean; errors: AssessmentFieldErrors; payload?: AssessmentPayload } {
  const errors: AssessmentFieldErrors = {};

  const maxEndpoints = options?.fields.endpoint_count.max ?? DEFAULT_LIMITS.MAX_ENDPOINTS;
  const minEndpoints = options?.fields.endpoint_count.min ?? 1;
  const maxSites = options?.fields.site_count.max ?? DEFAULT_LIMITS.MAX_SITES;
  const minSites = options?.fields.site_count.min ?? 1;
  const msgMin = options?.fields.message.min_length ?? DEFAULT_LIMITS.MESSAGE_MIN;
  const msgMax = options?.fields.message.max_length ?? DEFAULT_LIMITS.MESSAGE_MAX;

  const fullName = normalizeText(values.full_name);
  if (!fullName) {
    errors.full_name = 'Full name is required.';
  } else if (CONTROL_CHARS_RE.test(fullName)) {
    errors.full_name = 'Full name contains invalid characters.';
  } else if (fullName.length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.';
  } else if (fullName.length > 100) {
    errors.full_name = 'Full name must be at most 100 characters.';
  }

  const email = normalizeText(values.email).toLowerCase();
  if (!email) {
    errors.email = 'Email is required.';
  } else if (email.length > 254) {
    errors.email = 'Email must be at most 254 characters.';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Email must be a valid email address.';
  }

  const phone = normalizeText(values.phone);
  if (phone) {
    if (phone.length > 20 || !PHONE_RE.test(phone)) {
      errors.phone = 'Phone must be a valid phone number (digits, spaces, +, -, parentheses; 6–20 chars).';
    }
  }

  const companyName = normalizeText(values.company_name);
  if (!companyName) {
    errors.company_name = 'Company name is required.';
  } else if (CONTROL_CHARS_RE.test(companyName)) {
    errors.company_name = 'Company name contains invalid characters.';
  } else if (companyName.length < 2) {
    errors.company_name = 'Company name must be at least 2 characters.';
  } else if (companyName.length > 150) {
    errors.company_name = 'Company name must be at most 150 characters.';
  }

  const jobTitle = normalizeText(values.job_title);
  if (jobTitle) {
    if (CONTROL_CHARS_RE.test(jobTitle)) {
      errors.job_title = 'Job title contains invalid characters.';
    } else if (jobTitle.length > 100) {
      errors.job_title = 'Job title must be at most 100 characters.';
    }
  }

  const industry = values.industry.trim().toLowerCase();
  if (!industry) {
    errors.industry = 'Industry is required.';
  } else if (options?.fields.industry && !options.fields.industry.includes(industry)) {
    errors.industry = `Industry must be one of: ${options.fields.industry.join(', ')}.`;
  }

  const endpointRaw = values.endpoint_count.trim();
  let endpointCount = NaN;
  if (!endpointRaw) {
    errors.endpoint_count = 'Endpoint count is required.';
  } else if (!/^\d+$/.test(endpointRaw)) {
    errors.endpoint_count = 'Endpoint count must be a whole number.';
  } else {
    endpointCount = Number(endpointRaw);
    if (!Number.isInteger(endpointCount) || endpointCount < minEndpoints || endpointCount > maxEndpoints) {
      errors.endpoint_count = `Endpoint count must be between ${minEndpoints} and ${maxEndpoints.toLocaleString('en-US')}.`;
    }
  }

  const siteRaw = values.site_count.trim();
  let siteCount = 1;
  if (siteRaw) {
    if (!/^\d+$/.test(siteRaw)) {
      errors.site_count = 'Site count must be a whole number.';
    } else {
      siteCount = Number(siteRaw);
      if (!Number.isInteger(siteCount) || siteCount < minSites || siteCount > maxSites) {
        errors.site_count = `Site count must be between ${minSites} and ${maxSites.toLocaleString('en-US')}.`;
      }
    }
  }

  const interestedPackage = values.interested_package.trim().toLowerCase() || 'not_sure';
  if (
    options?.fields.interested_package &&
    !options.fields.interested_package.includes(interestedPackage)
  ) {
    errors.interested_package = `Interested package must be one of: ${options.fields.interested_package.join(', ')}.`;
  }

  const deploymentModel = values.deployment_model.trim().toLowerCase();
  if (
    deploymentModel &&
    options?.fields.deployment_model &&
    !options.fields.deployment_model.includes(deploymentModel)
  ) {
    errors.deployment_model = `Deployment model must be one of: ${options.fields.deployment_model.join(', ')}.`;
  }

  const message = normalizeText(values.message);
  if (!message) {
    errors.message = 'Message is required.';
  } else if (CONTROL_CHARS_RE.test(message)) {
    errors.message = 'Message contains invalid characters.';
  } else if (message.length < msgMin) {
    errors.message = `Message must be at least ${msgMin} characters.`;
  } else if (message.length > msgMax) {
    errors.message = `Message must be at most ${msgMax} characters.`;
  }

  if (values.privacy_consent !== true) {
    errors.privacy_consent = 'You must consent to the processing of your personal data.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  const payload: AssessmentPayload = {
    full_name: fullName,
    email,
    company_name: companyName,
    industry,
    endpoint_count: endpointCount,
    site_count: siteCount,
    interested_package: interestedPackage,
    message,
    privacy_consent: true,
    ...(phone ? { phone } : {}),
    ...(jobTitle ? { job_title: jobTitle } : {}),
    ...(deploymentModel ? { deployment_model: deploymentModel } : {}),
  };

  return { valid: true, errors: {}, payload };
}
