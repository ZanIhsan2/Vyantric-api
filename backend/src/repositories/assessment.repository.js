'use strict';
const crypto = require('node:crypto');
const { all, one } = require('./base');

const COLUMNS = `id, reference, full_name, email, phone, company_name, job_title, industry, endpoint_count, site_count,
  interested_package, deployment_model, message, privacy_consent, status, created_at`;

const present = (r) => r && { ...r, privacy_consent: r.privacy_consent === 1 };
const escapeLike = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

function newReference() {
  const d = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  return `VYA-${d}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
}

function createAssessmentRepository(db) {
  return {
    create(v) {
      const reference = newReference();
      const info = db.prepare(`INSERT INTO assessments
        (reference, full_name, email, phone, company_name, job_title, industry, endpoint_count, site_count,
         interested_package, deployment_model, message, privacy_consent)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(
        reference, v.full_name, v.email, v.phone, v.company_name, v.job_title, v.industry, v.endpoint_count,
        v.site_count, v.interested_package, v.deployment_model, v.message, v.privacy_consent ? 1 : 0);
      return this.findById(Number(info.lastInsertRowid));
    },

    findById: (id) => present(one(db, `SELECT ${COLUMNS} FROM assessments WHERE id = ?`, id)),

    list({ page, perPage, status, industry, search }) {
      const where = []; const params = [];
      if (status) { where.push('status = ?'); params.push(status); }
      if (industry) { where.push('industry = ?'); params.push(industry); }
      if (search) {
        where.push(`(company_name LIKE ? ESCAPE '\\' OR full_name LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\')`);
        const like = `%${escapeLike(search)}%`;
        params.push(like, like, like);
      }
      const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
      const total = one(db, `SELECT COUNT(*) AS n FROM assessments ${clause}`, ...params).n;
      const rows = all(db, `SELECT ${COLUMNS} FROM assessments ${clause} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        ...params, perPage, (page - 1) * perPage);
      return { total, rows: rows.map(present) };
    },
  };
}

module.exports = { createAssessmentRepository };
