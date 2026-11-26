const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const { signToken, getJwtSecret } = require('../utils/jwt');

test('genera un JWT verificable con identidad, rol y vencimiento', () => {
  const secretAnterior = process.env.JWT_SECRET;
  const expiracionAnterior = process.env.JWT_EXPIRES_IN;
  process.env.JWT_SECRET = 'secreto-de-prueba-con-mas-de-32-caracteres';
  process.env.JWT_EXPIRES_IN = '1h';

  const token = signToken({ id: 42, rol: 'docente' });
  const payload = jwt.verify(token, getJwtSecret());

  assert.equal(payload.id, 42);
  assert.equal(payload.rol, 'docente');
  assert.ok(payload.exp > payload.iat);

  if (secretAnterior === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = secretAnterior;
  if (expiracionAnterior === undefined) delete process.env.JWT_EXPIRES_IN;
  else process.env.JWT_EXPIRES_IN = expiracionAnterior;
});
