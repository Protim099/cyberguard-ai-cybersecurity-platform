import { Router } from 'express';
import validator from 'validator';
import auth from '../middleware/auth.js';
import Scan from '../models/Scan.js';

const router = Router();
router.use(auth);

// Heuristic demo only: this is not a reputation database or malware scanner.
function assessUrl(raw) {
  let url;
  try { url = new URL(raw); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol)) return null;
  const findings = [];
  if (url.protocol !== 'https:') findings.push('Connection does not use HTTPS.');
  if (url.hostname.includes('xn--')) findings.push('Internationalized/punycode hostname detected.');
  if (/\d{1,3}(\.\d{1,3}){3}/.test(url.hostname)) findings.push('Hostname appears to use an IP address.');
  if (url.hostname.split('.').length > 4) findings.push('Unusually many subdomains.');
  if (url.hostname.length > 45) findings.push('Unusually long hostname.');
  if (/(login|verify|wallet|password|secure|account)/i.test(url.pathname + url.search)) findings.push('Path or query contains sensitive-action keywords.');
  const score = Math.min(100, findings.length * 22);
  return { findings: findings.length ? findings : ['No obvious heuristic indicators found. This does not prove the site is safe.'], score, risk: score >= 60 ? 'High' : score >= 25 ? 'Medium' : 'Low' };
}

router.post('/url', async (req, res, next) => {
  try {
    const target = (req.body.url || '').trim();
    if (!validator.isURL(target, { require_protocol: true, protocols: ['http', 'https'], require_tld: false }))
      return res.status(400).json({ message: 'Enter a valid http:// or https:// URL.' });
    const result = assessUrl(target);
    if (!result) return res.status(400).json({ message: 'Only HTTP and HTTPS URLs are supported.' });
    const scan = await Scan.create({ user: req.userId, type: 'url', target, ...result });
    res.status(201).json(scan);
  } catch (e) { next(e); }
});

router.post('/headers', async (req, res, next) => {
  try {
    const target = (req.body.url || '').trim();
    let parsed;
    try { parsed = new URL(target); } catch { return res.status(400).json({ message: 'Enter a valid URL.' }); }
    if (!['http:', 'https:'].includes(parsed.protocol)) return res.status(400).json({ message: 'Only HTTP and HTTPS are supported.' });
    // Production warning: this endpoint needs robust SSRF defenses before public deployment.
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    let response;
    try { response = await fetch(parsed, { method: 'HEAD', redirect: 'manual', signal: controller.signal }); }
    finally { clearTimeout(timeout); }
    const headers = response.headers;
    const checks = [
      ['content-security-policy', 'Content-Security-Policy'],
      ['strict-transport-security', 'Strict-Transport-Security'],
      ['x-content-type-options', 'X-Content-Type-Options'],
      ['referrer-policy', 'Referrer-Policy'],
      ['permissions-policy', 'Permissions-Policy']
    ];
    const missing = checks.filter(([key]) => !headers.has(key)).map(([, label]) => `${label} header is missing.`);
    const score = Math.round((missing.length / checks.length) * 100);
    const scan = await Scan.create({ user: req.userId, type: 'headers', target, findings: missing.length ? missing : ['All checked security headers were present.'], score, risk: score >= 60 ? 'High' : score >= 25 ? 'Medium' : 'Low' });
    res.status(201).json(scan);
  } catch (e) { next(e); }
});

router.get('/history', async (req, res, next) => {
  try {
    const scans = await Scan.find({ user: req.userId }).sort({ createdAt: -1 }).limit(50);
    res.json(scans);
  } catch (e) { next(e); }
});
router.get('/summary', async (req, res, next) => {
  try {
    const scans = await Scan.find({ user: req.userId });
    res.json({ total: scans.length, high: scans.filter(s => s.risk === 'High').length, medium: scans.filter(s => s.risk === 'Medium').length, low: scans.filter(s => s.risk === 'Low').length });
  } catch (e) { next(e); }
});
export default router;
