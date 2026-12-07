// Servidor de CONTRATO para probar el modo "API real" de la app SIN el backend.
// Responde con la misma forma JSON que el backend Node/Express de AsistenciaApp
// (POST /api/auth/login, GET /api/reportes/mi-historial, ...). NO es el backend real.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'mock');
const load = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
const usuarios = load('usuarios.json');
const historial = load('historial.json');
const fichas = load('fichas.json');
const matriculas = load('matriculas.json');
const sesiones = load('sesiones.json');
const justificaciones = load('justificaciones.json');
const notificaciones = load('notificaciones.json');
const seguimiento = load('seguimiento.json');
const PASSWORD = 'Demo2026*';

function resumen(detalle) {
  const n = detalle.length;
  const c = (e) => detalle.filter((d) => d.estado === e).length;
  const ok = detalle.filter((d) => ['presente', 'tardanza', 'justificada'].includes(d.estado)).length;
  return { total: n, presentes: c('presente'), tardanzas: c('tardanza'), ausencias: c('ausente'), justificadas: c('justificada'), porcentaje: n ? Math.round((ok / n) * 100) : 100, minimo: 80 };
}

export function startStubApi(port) {
  const server = http.createServer((req, res) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, Authorization', 'Access-Control-Allow-Methods': 'GET,POST,PATCH,PUT,DELETE,OPTIONS' };
    const send = (status, body) => { res.writeHead(status, { 'Content-Type': 'application/json', ...cors }); res.end(JSON.stringify(body)); };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }

    const url = new URL(req.url, 'http://x');
    const p = url.pathname;
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => {
      if (p === '/api/auth/login' && req.method === 'POST') {
        const { correo, contrasena } = JSON.parse(raw || '{}');
        const u = usuarios.find((x) => x.correo === String(correo || '').toLowerCase());
        if (!u || contrasena !== PASSWORD) return send(401, { mensaje: 'Correo o contraseña incorrectos' });
        return send(200, { token: `stub-token-${u.id}`, usuario: { id: u.id, nombres: u.nombres, apellidos: u.apellidos, correo: u.correo, rol: u.rol } });
      }
      const m = /^stub-token-(\d+)$/.exec((req.headers.authorization || '').replace('Bearer ', ''));
      const user = m && usuarios.find((x) => x.id === Number(m[1]));
      if (!user) return send(401, { mensaje: 'No autenticado' });

      if (p === '/api/auth/perfil') return send(200, user);
      if (p === '/api/reportes/mi-historial') {
        const h = historial[String(user.id)] || { fichas: [], id_ficha: null, detalle: [] };
        return send(200, { ...h, resumen: h.id_ficha ? resumen(h.detalle) : null });
      }
      if (p === '/api/fichas') return send(200, user.rol === 'instructor' ? fichas.filter((f) => f.id_instructor === user.id) : fichas);
      let mm;
      if ((mm = /^\/api\/fichas\/(\d+)\/matriculas$/.exec(p))) return send(200, matriculas[mm[1]] || []);
      if (p === '/api/sesiones/hoy') return send(200, user.rol === 'instructor' ? sesiones.hoy.filter((s) => s.id_instructor === user.id) : sesiones.hoy);
      if ((mm = /^\/api\/sesiones\/(\d+)$/.exec(p))) return sesiones.detalle[mm[1]] ? send(200, sesiones.detalle[mm[1]]) : send(404, { mensaje: 'Sesión no encontrada' });
      if (p === '/api/justificaciones') return send(200, justificaciones);
      if (p === '/api/notificaciones') return send(200, notificaciones[String(user.id)] || []);
      if ((mm = /^\/api\/notificaciones\/(\d+)\/leida$/.exec(p))) return send(200, { ok: true });
      if (p === '/api/reportes/estadisticas') return send(200, seguimiento.estadisticas);
      if (p === '/api/reportes/resumen') return send(200, seguimiento.resumen);
      return send(404, { mensaje: 'Ruta no encontrada' });
    });
  });
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () => resolve(server)));
}
