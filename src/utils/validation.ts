// ─── Auth Validation ──────────────────────────────────────────────────────────

export const validateEmail = (email: string): string | null => {
  if (!email.trim()) return 'Email is required';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Please enter a valid email address';
  return null;
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Password is required';
  if (password.length < 8) return 'Password must be at least 8 characters';
  return null;
};

export const validateFullName = (name: string): string | null => {
  if (!name.trim()) return 'Full name is required';
  if (name.trim().length < 2) return 'Name must be at least 2 characters';
  return null;
};

export const validatePakistaniPhone = (phone: string): string | null => {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return 'Phone number is required';
  // Accept: 03xx xxxxxxx, 3xx xxxxxxx, +923xx xxxxxxx
  const local = digits.startsWith('92') ? digits.slice(2) : digits;
  const stripped = local.startsWith('0') ? local.slice(1) : local;
  if (stripped.length !== 9) return 'Enter a valid Pakistani mobile number';
  if (!stripped.startsWith('3')) return 'Mobile numbers should start with 3';
  return null;
};

export const formatPakistaniPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.startsWith('92')) return '+' + digits;
  if (digits.startsWith('0')) return '+92' + digits.slice(1);
  if (digits.startsWith('3')) return '+92' + digits;
  return '+92' + digits;
};

// ─── Event Validation ─────────────────────────────────────────────────────────

export const validateDate = (dateStr: string): string | null => {
  if (!dateStr.trim()) return 'Date is required';
  const re = /^\d{4}-\d{2}-\d{2}$/;
  if (!re.test(dateStr)) return 'Use format YYYY-MM-DD';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 'Invalid date';
  return null;
};

export const validateTime = (timeStr: string): string | null => {
  if (!timeStr.trim()) return 'Time is required';
  const re = /^\d{2}:\d{2}$/;
  if (!re.test(timeStr)) return 'Use format HH:MM (e.g. 18:00)';
  const [h, m] = timeStr.split(':').map(Number);
  if (h > 23 || m > 59) return 'Invalid time';
  return null;
};

export const validateUrl = (url: string): string | null => {
  if (!url) return null; // optional field
  try {
    new URL(url);
    return null;
  } catch {
    return 'Please enter a valid URL (starting with https://)';
  }
};

// ─── OTP ─────────────────────────────────────────────────────────────────────

export const validateOtp = (code: string): string | null => {
  if (!code) return 'OTP is required';
  if (code.length !== 6 || !/^\d{6}$/.test(code)) return 'Enter the 6-digit code';
  return null;
};

// ─── Generic ─────────────────────────────────────────────────────────────────

export const isNotEmpty = (val: string): boolean => val.trim().length > 0;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);
