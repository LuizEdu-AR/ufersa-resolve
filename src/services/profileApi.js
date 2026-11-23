import { getSession, getUser } from './cognitoAuth';

const API_URL = 'https://rnmh827m6c.execute-api.us-east-1.amazonaws.com';

function authorizationToken() {
  // The HTTP API JWT authorizer accepts a Cognito ID token when the audience
  // is the app client ID. The existing WebSocket flow remains untouched.
  const session = getSession();
  if (!session?.id_token) throw new Error('Sua sessão expirou. Entre novamente para continuar.');
  const payload = getUser();
  if (payload?.exp && payload.exp * 1000 <= Date.now()) {
    throw new Error('Sua sessão expirou. Entre novamente para continuar.');
  }
  return session.id_token;
}

async function request(method, body) {
  let response;
  try {
    response = await fetch(`${API_URL}/profile`, {
      method,
      headers: {
        Authorization: `Bearer ${authorizationToken()}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Não foi possível conectar à API de perfil. Verifique o CORS e a conexão.');
  }
  const raw = await response.text();
  let result = {};
  try { result = raw ? JSON.parse(raw) : {}; } catch { result = { message: raw }; }
  if (!response.ok) {
    const detail = result?.message || result?.error || `Erro HTTP ${response.status}`;
    throw new Error(response.status === 401 || response.status === 403
      ? 'Acesso não autorizado. Confira o JWT Authorizer e entre novamente.'
      : `Não foi possível ${method === 'GET' ? 'consultar' : 'salvar'} o perfil: ${detail}`);
  }
  if (typeof result?.body === 'string') {
    try { return JSON.parse(result.body); } catch { /* keep original */ }
  }
  return result;
}

export const getProfile = () => request('GET');
export const updateProfile = (data) => request('PUT', data);
