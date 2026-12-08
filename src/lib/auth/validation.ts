const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return "Email is required.";
  if (!EMAIL_RE.test(value)) return "Enter a valid email address.";
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-zA-Z]/.test(password)) return "Password must include a letter.";
  if (!/[0-9]/.test(password)) return "Password must include a number.";
  return null;
}

export function validateName(name: string, label: string): string | null {
  const value = name.trim();
  if (value.length < 2) return `${label} must be at least 2 characters.`;
  return null;
}

export function validateClinicSlug(slug: string): string | null {
  const value = slug.trim().toLowerCase();
  if (!value) return "Clinic ID (slug) is required.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    return "Use lowercase letters, numbers, and hyphens only.";
  }
  return null;
}