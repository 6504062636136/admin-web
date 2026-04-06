export function appendFormValue(formData, key, value) {
  if (!formData || !key) return;

  if (value === undefined || value === null) return;

  if (value instanceof File) {
    formData.append(key, value);
    return;
  }

  if (Array.isArray(value) || (typeof value === "object" && value !== null)) {
    formData.append(key, JSON.stringify(value));
    return;
  }

  formData.append(key, String(value));
}

export function toFormData(values = {}, options = {}) {
  const formData = new FormData();
  const { omitEmptyStrings = false } = options;

  Object.entries(values || {}).forEach(([key, value]) => {
    if (omitEmptyStrings && typeof value === "string" && !value.trim()) return;
    appendFormValue(formData, key, value);
  });

  return formData;
}

