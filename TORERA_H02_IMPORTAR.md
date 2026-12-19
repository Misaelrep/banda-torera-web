# H02 — Importar en Codespaces sin desplegar

**Rama:** torera/prototipo-p01  
**Base P01:** ffcface586be0c65f75a12ec5a61c0a60bd4991a  
**Commit H02:** 601b9a742d719b7b293cc4d2a17c10bcf82afbdf  
**Prerrequisito del bundle:** b1172b7aa585b0cf9b2233ffaa436f92163b6158 (V2 de Claude; presente en origin/claude/sweet-clarke-6it04i).

1. Descomprime el paquete. Sube únicamente `TORERA_H02.bundle` a la raíz del repositorio en el Codespace. No añadas el bundle al repositorio.
2. Abre la terminal y comprueba que estás en el repositorio correcto y que no hay cambios sin guardar (salvo el bundle subido, que debe permanecer sin seguimiento).
   
   ```bash
   git remote -v
   git status --short --branch
   git fetch origin
   git bundle verify TORERA_H02.bundle
   git fetch ./TORERA_H02.bundle refs/heads/torera/prototipo-p01:refs/heads/torera/h02-entrega
   git rev-parse torera/h02-entrega
   ```
   
   El último comando debe mostrar exactamente el SHA H02 de arriba. Si el fetch falla, detente; no fuerces la actualización, no uses reset --hard.

3. Si tu rama local `torera/prototipo-p01` ya existe y todavía está en P01, comprueba su SHA antes de avanzar:

   ```bash
   git switch torera/prototipo-p01
   git rev-parse HEAD
   ```

   Solo si el SHA es exactamente la base P01 (o ya es el H02 final), avanza:

   ```bash
   git merge --ff-only torera/h02-entrega
   git rev-parse HEAD
   ```

   Si tu rama local todavía no existe, puedes crearla directamente desde la entrega verificada:

   ```bash
   git switch -c torera/prototipo-p01 torera/h02-entrega
   git rev-parse HEAD
   ```

   Si existen cambios más recientes o una historia distinta, detente y conserva tu trabajo.

4. Ejecuta:

   ```bash
   npm ci
   npm run lint
   npm run build
   npm run dev
   ```

5. Abre el puerto que indique Next desde **Ports** y selecciona **Historia** o añade `/#historia` a la URL de la vista previa. Si tienes un servidor previo activo, detenlo con Ctrl+C antes de iniciar otro.

No ejecutes git push, no abras un PR hacia main y no despliegues como parte de esta ronda. Conserva el bundle hasta verificar que HEAD es el commit H02 y revisar el prototipo.
