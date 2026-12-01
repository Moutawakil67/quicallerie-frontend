export class ApiError extends Error {
  constructor(message, { status = 400, fieldErrors = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function normalizeError(error) {
  if (!error) {
    return { message: 'Une erreur inattendue est survenue.', fieldErrors: {} };
  }

  if (error instanceof ApiError) {
    return {
      message: error.message,
      fieldErrors: error.fieldErrors || {},
      status: error.status,
    };
  }

  // Format standard Laravel 422 { message, errors: { champ: [msg] } }
  if (error.errors && typeof error.errors === 'object') {
    const fieldErrors = {};
    for (const [key, messages] of Object.entries(error.errors)) {
      fieldErrors[key] = Array.isArray(messages) ? messages[0] : String(messages);
    }
    return {
      message: error.message || 'Veuillez corriger les champs en erreur.',
      fieldErrors,
      status: error.status || 422,
    };
  }

  return {
    message: error.message || 'Impossible de contacter le serveur.',
    fieldErrors: {},
    status: error.status || 500,
  };
}
