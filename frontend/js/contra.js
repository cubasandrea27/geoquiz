

document.addEventListener('DOMContentLoaded', () => {
  const btnPedir = document.getElementById('btnPedirRecuperacion');
  const btnRestablecer = document.getElementById('btnRestablecerPassword');
  const pasoPedido = document.getElementById('paso-pedido');
  const pasoConfirmacion = document.getElementById('paso-confirmacion');
  const pasoRestablecer = document.getElementById('paso-restablecer');
  const tokenInput = document.getElementById('token-recuperar');

  function mostrarRestablecimiento(token = '', minutos = null) {
    pasoPedido.style.display = 'none';
    pasoConfirmacion.style.display = 'none';
    pasoRestablecer.style.display = 'block';
    tokenInput.value = token;
    document.getElementById('vence-token').textContent = minutos
      ? `Este token vence en ${minutos} minutos y puede utilizarse una sola vez.`
      : 'El token puede utilizarse una sola vez y debe estar vigente.';
    (token ? document.getElementById('password-nueva') : tokenInput).focus();
  }

  btnPedir.addEventListener('click', async () => {
    const credencial = document.getElementById('credencial-recuperar').value.trim();
    if (!credencial) {
      mostrarNotificacion('Ingresá tu DNI o email para continuar.', 'error');
      return;
    }

    btnPedir.disabled = true;
    try {
      const res = await fetch(`${API_BASE}/api/recuperacion/solicitar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credencial })
      });
      const data = await leerJson(res);
      if (!res.ok) throw new Error(mensajeDeError(res, data, 'No se pudo solicitar la recuperación.'));

      if (data.resetToken) {
        mostrarRestablecimiento(data.resetToken, data.expiresInMinutes);
        mostrarNotificacion('Token de recuperación generado para la prueba local.', 'exito', 6000);
      } else {
        pasoPedido.style.display = 'none';
        pasoConfirmacion.style.display = 'block';
      }
    } catch (error) {
      mostrarNotificacion(error.message || 'No se pudo conectar con el servidor.', 'error');
    } finally {
      btnPedir.disabled = false;
    }
  });

  btnRestablecer.addEventListener('click', async () => {
    const token = tokenInput.value.trim();
    const nuevaPassword = document.getElementById('password-nueva').value;
    const confirmacion = document.getElementById('password-confirmar').value;

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      mostrarNotificacion('Ingresá un token de recuperación válido.', 'error');
      return;
    }
    if (nuevaPassword.length !== 8) {
      mostrarNotificacion('La contraseña debe tener exactamente 8 caracteres.', 'error');
      return;
    }
    if (nuevaPassword !== confirmacion) {
      mostrarNotificacion('Las contraseñas no coinciden.', 'error');
      return;
    }

    btnRestablecer.disabled = true;
    try {
      const res = await fetch(`${API_BASE}/api/recuperacion/restablecer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, nuevaPassword })
      });
      const data = await leerJson(res);
      if (!res.ok) throw new Error(mensajeDeError(res, data, 'No se pudo cambiar la contraseña.'));

      pasoRestablecer.style.display = 'none';
      pasoConfirmacion.style.display = 'block';
      document.getElementById('mensaje-confirmacion').textContent = '✓ Contraseña actualizada correctamente. Ya podés iniciar sesión.';
      mostrarNotificacion('Contraseña actualizada correctamente.', 'exito');
    } catch (error) {
      mostrarNotificacion(error.message || 'No se pudo cambiar la contraseña.', 'error');
    } finally {
      btnRestablecer.disabled = false;
    }
  });

  const tokenUrl = new URLSearchParams(window.location.search).get('token');
  if (tokenUrl) mostrarRestablecimiento(tokenUrl);
});
