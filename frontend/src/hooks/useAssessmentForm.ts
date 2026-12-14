import { useCallback, useState } from 'react';
import { ApiError } from '../api/client';
import { vyantricApi } from '../api/vyantric';
import type { AssessmentOptionsData, AssessmentRecord } from '../types/api';
import {
  type AssessmentFieldErrors,
  type AssessmentFormValues,
  validateAssessmentForm,
} from '../utils/validators';

const INITIAL_VALUES: AssessmentFormValues = {
  full_name: '',
  email: '',
  phone: '',
  company_name: '',
  job_title: '',
  industry: '',
  endpoint_count: '',
  site_count: '1',
  interested_package: 'not_sure',
  deployment_model: '',
  message: '',
  privacy_consent: false,
};

export function useAssessmentForm(options?: AssessmentOptionsData | null) {
  const [values, setValues] = useState<AssessmentFormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<AssessmentFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rateLimitMessage, setRateLimitMessage] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    message: string;
    record: AssessmentRecord;
  } | null>(null);

  const setFieldValue = useCallback(
    <K extends keyof AssessmentFormValues>(field: K, value: AssessmentFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setFieldErrors((prev) => {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      });
      setSubmitError(null);
      setRateLimitMessage(null);
    },
    [],
  );

  const preselectPackage = useCallback((packageSlug: string) => {
    setValues((prev) => ({ ...prev, interested_package: packageSlug }));
    setSubmittedRecord(null);
  }, []);

  const resetForm = useCallback(() => {
    setValues(INITIAL_VALUES);
    setFieldErrors({});
    setSubmitError(null);
    setRateLimitMessage(null);
    setSubmittedRecord(null);
  }, []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSubmitError(null);
      setRateLimitMessage(null);

      const validation = validateAssessmentForm(values, options);
      if (!validation.valid || !validation.payload) {
        setFieldErrors(validation.errors);
        setSubmitError('Please review the highlighted fields before submitting.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await vyantricApi.submitAssessment(validation.payload);
        setSubmittedRecord({
          message: res.message,
          record: res.data,
        });
        setFieldErrors({});
      } catch (err) {
        if (err instanceof ApiError) {
          if (err.status === 422 && err.errors.length > 0) {
            const mapped: AssessmentFieldErrors = {};
            for (const item of err.errors) {
              if (item.field && item.field in INITIAL_VALUES) {
                mapped[item.field as keyof AssessmentFormValues] = item.message;
              }
            }
            setFieldErrors(mapped);
            setSubmitError(err.message || 'Validation failed. Please check your inputs.');
          } else if (err.status === 429) {
            const waitText = err.retryAfterSeconds
              ? ` Please wait ${err.retryAfterSeconds} seconds before trying again.`
              : ' Please wait a moment before trying again.';
            setRateLimitMessage(`${err.message}${waitText}`);
          } else {
            setSubmitError(err.message);
          }
        } else {
          setSubmitError('An unexpected error occurred while submitting your request.');
        }
      } finally {
        setSubmitting(false);
      }
    },
    [values, options],
  );

  return {
    values,
    fieldErrors,
    submitting,
    submitError,
    rateLimitMessage,
    submittedRecord,
    setFieldValue,
    preselectPackage,
    resetForm,
    handleSubmit,
  };
}
