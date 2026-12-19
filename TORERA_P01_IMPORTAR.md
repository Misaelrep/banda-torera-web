# Transferencia segura — P01
1. Descarga y descomprime TORERA_P01_Paquete.zip.
2. Abre tu Codespace de https://github.com/misaelrep/banda-torera-web.
3. Desde el explorador de archivos del Codespace sube TORERA_P01.bundle a la raíz (donde está package.json).
4. En la terminal comprueba primero `git status`. Si hay cambios no guardados, no continúes: consérvalos y consulta.
5. Ejecuta estos comandos desde la raíz:
```bash
git fetch origin
git bundle verify TORERA_P01.bundle
git fetch ./TORERA_P01.bundle refs/heads/codex/torera-p01:refs/heads/codex/torera-p01
git switch codex/torera-p01
git push -u origin codex/torera-p01
npm ci
npm run dev
```
Si el puerto 3000 ya está ocupado, detén el servidor anterior primero (Ctrl+C en su terminal) o utiliza el puerto que indique Next. Abre la pestaña Ports y abre el puerto del servidor en browser. El bundle puede eliminarse después de importarlo, no se incluye en el proyecto ni se debe hacer git add del bundle. 
La rama incluye los commits locales 5f0a365 y ffcface sobre b1172b7 (V2 de Claude). NO fusionar a main. Si un comando falla, detenerse y compartir el error.
