# INSTRUCTIONS.md — Pautas obligatorias de desarrollo

> **Fuente única de verdad de las reglas.** Aplica a cualquier agente, subagente, script o persona que modifique este repositorio.
> `AGENT.md` aporta contexto; este archivo impone normas. Ante conflicto entre fuentes de instrucciones, prevalece **la regla más restrictiva**.
> Toda excepción requiere aprobación explícita del usuario y debe quedar registrada.

## 1. Jerarquía y cumplimiento

1.1. **DEBE** leerse `AGENT.md` y este archivo antes de proponer o realizar cambios.
1.2. **DEBE** respetarse la separación de capas (backend / frontend / documentación) y el estilo y nomenclatura del código circundante.
1.3. **DEBE** mantenerse el idioma español en documentación, mensajes de commit y textos de interfaz cuando el proyecto ya los usa así.
1.4. **NO DEBE** modificarse este archivo, `AGENT.md`, `AGENTS.md` ni `opencode.json` para relajar una regla sin aprobación explícita del usuario.

## 2. Flujo de trabajo, verificación y autorización de commits

2.1. **PROHIBIDO** commitear directamente sobre `main`. Todo cambio, incluidos `docs:`, `fix:` y `chore:`, **DEBE** desarrollarse en una rama `feature/`, `fix/` o `docs/` creada desde `main` actualizado. `main` solo recibe merges de Pull Request.
2.2. **Verificación previa obligatoria**: antes de cualquier `git add`, el agente **DEBE** revisar el contenido íntegro de cada archivo afectado. Antes de solicitar autorización **DEBE** mostrar al usuario:
   - `git status --short` y `git diff --check`;
   - `git diff` y `git diff --cached`, o el contenido completo si se trata de archivos nuevos;
   - el resultado de `pnpm lint` y `pnpm build` en `frontend/`, y la comprobación de arranque del backend con `GET /api/health` cuando el cambio afecte al backend;
   - la rama de trabajo, la lista exacta de archivos a incluir y el mensaje de commit propuesto.
2.3. **Autorización expresa, previa y por commit**: el commit solo **PUEDE** ejecutarse tras una aprobación explícita del usuario para ese commit concreto, posterior a la verificación de 2.2. El silencio, un "continúa" genérico, una autorización anterior o una aprobación implícita **NO** son válidos. Cualquier modificación de archivos tras la autorización **la invalida** y obliga a repetir verificación y autorización.
2.4. **Sin atajos**: **PROHIBIDOS** `git commit -a` / `-am`, `--no-verify`, `--amend` sin nueva autorización, y cualquier hook o script que genere commits automáticos. En los permisos de OpenCode **DEBE** usarse solo **Allow once**; nunca **Allow always** para `git commit` / `git push`.
2.5. Los commits **DEBEN** usar formato convencional (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`) con descripción clara y en español.
2.6. **PROHIBIDOS** `push --force`, `push --force-with-lease` sobre `main`, rebase de historial publicado y `reset --hard` sobre ramas compartidas.
2.7. Publicación: `git push -u origin <rama>` —también con autorización expresa— y apertura de **Pull Request hacia `main`**; la integración **SOLO** por merge del PR.
2.8. Tras el commit, **DEBE** verificarse que el contenido coincide exactamente con lo revisado (`git show --stat`, `git diff`).

## 3. Seguridad y secretos

3.1. **PROHIBIDO** versionar `.env`, tokens, claves, contraseñas reales o credenciales. Todo secreto **DEBE** provenir de variables de entorno y estar documentado como placeholder en el `.env.example` correspondiente.
3.2. **PROHIBIDO** desactivar o eludir `middleware/auth.js`, `helmet`, CORS o las validaciones de `express-validator` en rutas existentes. Las rutas nuevas **DEBEN** usar `router.use(auth)` salvo `POST /auth/login` y `GET /api/health`.
3.3. **PROHIBIDO** registrar en logs datos personales de miembros, contraseñas, tokens o configuración de correo con credenciales.
3.4. **NO DEBE** cambiarse `ENCRYPTION_KEY` sin ejecutar y verificar `pnpm run migrate-encryption`; **NO DEBE** usarse la clave por defecto de `utils/encryption.js` fuera de desarrollo local.
3.5. **NO DEBE** reducirse el costo de bcrypt, la expiración de JWT por debajo de lo configurado ni añadir datos sensibles sin cifrar a la base de datos.
3.6. Antes de publicar cualquier cambio, **DEBE** comprobarse que no hay secretos en el diff.

## 4. Esquema, modelos y migraciones

4.1. Un cambio de modelo **DEBE** actualizar en el mismo cambio: el modelo, las asociaciones en `backend/src/models/index.js`, los seeders afectados, los controllers, `backend/API_ENDPOINTS.md` y el espejo en `frontend/src/services/api.js` cuando aplique.
4.2. **PROHIBIDO** `syncModels({ force: true })` o `resetDatabase.js` contra datos de producción. El esquema se sincroniza con `syncModels()` al arrancar; cualquier cambio destructivo **DEBE** planificarse y aprobarse explícitamente.
4.3. Las claves foráneas y los alias de asociación **DEBEN** declararse en `models/index.js`, nunca de forma ad hoc en controllers.
4.4. **DEBEN** conservarse los invariantes: `Payment.monthYear` en `YYYY-MM`, `receiptNumber` y `certificateNumber` únicos, `BeltLevel.order` único, `Member.isActive` como campo de estado y `Graduation.score` entre 0 y 100.

## 5. Cifrado de datos personales

5.1. El único punto de cifrado **ES** `backend/src/utils/encryption.js` junto con los hooks `beforeCreate`, `beforeUpdate` y `afterFind` de `backend/src/models/Member.js`. **PROHIBIDO** duplicar esa lógica o crear funciones paralelas.
5.2. Los campos cifrados son `firstName`, `lastName`, `phone` y `notes`; `email` y el resto **NO** se cifran. Todo dato personal nuevo **DEBE** cifrarse con el mismo mecanismo.
5.3. El hook `afterFind` ya entrega los datos descifrados: **NO DEBE** añadirse otra llamada a `decrypt()` sobre resultados ya procesados por él.
5.4. Cualquier cambio en el algoritmo, la clave o el conjunto de campos cifrados **DEBE** incluir su migración y su verificación con los scripts de `backend/src/scripts/`.

## 6. API backend

6.1. Todas las rutas **DEBEN** colgar de `/api`, con un archivo por dominio en `src/routes/` y su lógica en `src/controllers/`.
6.2. Las mutaciones **DEBEN** validarse con `express-validator` en el router antes del controller.
6.3. Las respuestas **DEBEN** ser JSON con códigos HTTP coherentes (`200`, `201`, `400`, `401`, `404`, `500`) y mensajes en el formato ya usado (`{ message }`, `{ error }`).
6.4. Todo endpoint nuevo o modificado **DEBE** documentarse en `backend/API_ENDPOINTS.md` y reflejarse en `frontend/src/services/api.js` en el mismo cambio.
6.5. **NO DEBE** incorporarse lógica de negocio en `server.js` ni en los routers fuera de validación y registro de rutas.

## 7. Frontend

7.1. Las páginas van en `src/pages/`, los componentes reutilizables en `src/components/`, el estado de sesión en `src/context/` y las llamadas HTTP en `src/services/api.js`.
7.2. **PROHIBIDO** usar Axios o `fetch` fuera de `src/services/api.js`. Las rutas nuevas **DEBEN** protegerse con `ProtectedRoute` y registrarse en `App.jsx` y en la navegación de `Layout.jsx` cuando corresponda.
7.3. Los estilos **DEBEN** usar Tailwind CSS; las notificaciones, `useAlert` con SweetAlert2; los gráficos, Chart.js vía `react-chartjs-2`.
7.4. **DEBE** ejecutarse `pnpm lint` sin errores y `pnpm build` correctamente antes de solicitar la autorización de commit.

## 8. Documentación y respaldo de chats

8.1. Todo cambio funcional **DEBE** mantener sincronizados `README.md`, `backend/API_ENDPOINTS.md`, `DEPLOY.md` y/o `AGENT.md` según corresponda.
8.2. **DEBE** respetarse la estrategia de `docs/chat-backup-strategy.md` y `docs/chats/README.md`: sesiones en `sessions/` con `YYYY-MM-DD-tema.json` y resúmenes en `summaries/` con `YYYY-MM-DD-tema-summary.md`, usando `backup-chat.bat` cuando aplique.
8.3. **PROHIBIDO** incluir información sensible en los respaldos de chat; **DEBE** revisarse antes de versionarlos.

## 9. Deuda técnica conocida — "no empeorar"

Estas inconsistencias están detectadas. **NO DEBEN** replicarse en código nuevo ni "corregirse" en silencio como efecto colateral de otro cambio; cualquier corrección **DEBE** ser una tarea explícita y autorizada.

| Ámbito | Situación detectada |
| --- | --- |
| `services/cronService.js` | `findOverdueMembers` consulta `status: 'active'` y `Payment.month` / `Payment.year`, pero los modelos usan `isActive` y `monthYear` (`YYYY-MM`) |
| Cifrado | Solo los controllers que consultan `Member` directamente (`qrController`, `alertController`, `reportsController`) llaman `decrypt()` de más: el hook `afterFind` ya descifra esos resultados. Los `decrypt()` sobre miembros cargados con `include` (`classController`, `graduationController`, `paymentController`, `reportsController`) son **necesarios**, porque Sequelize v6 no ejecuta `afterFind` en modelos incluidos |
| Seguridad | `utils/encryption.js` admite una clave por defecto hardcodeada; `emailService.js` tiene `debug: true`, logs de configuración y `tls.rejectUnauthorized: false` |
| Nomenclatura | Coexisten "Dojo Manager", "Dojo Lanza Mexicana" y "DOJO LANZA MEXICO" |
| Calidad | No hay suite de tests (`pnpm test` del backend falla a propósito) ni workflows de CI |

## 10. Definition of Done

Antes de solicitar la autorización de commit, **DEBE** comprobarse:

- [ ] Cambios mínimos, localizados y coherentes con el estilo del proyecto.
- [ ] Rama de trabajo correcta; `main` sin commits directos.
- [ ] `git diff --check` sin errores y sin secretos en el diff.
- [ ] `pnpm lint` y `pnpm build` en `frontend/` correctos (cuando aplique).
- [ ] Backend arranca y `GET /api/health` responde `200` (cuando aplique).
- [ ] Documentación, `API_ENDPOINTS.md` y `api.js` sincronizados (cuando aplique).
- [ ] Contenido íntegro de los archivos revisado y mostrado al usuario junto al mensaje de commit propuesto.
- [ ] Autorización expresa del usuario recibida **después** de esa revisión.
