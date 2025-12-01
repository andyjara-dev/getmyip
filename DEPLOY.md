# Guía de Despliegue en VPS Vultr

## Paso 1: Configurar DNS del Dominio

1. Ve al panel de control de tu dominio getmyip.online
2. Configura los siguientes registros DNS:

```
Tipo: A
Nombre: @
Valor: [IP_DE_TU_VPS_VULTR]
TTL: 3600

Tipo: A
Nombre: www
Valor: [IP_DE_TU_VPS_VULTR]
TTL: 3600
```

3. Espera 5-10 minutos para que los DNS se propaguen

## Paso 2: Conectarse al VPS

```bash
ssh root@[IP_DE_TU_VPS]
```

## Paso 3: Ejecutar el Script de Instalación

```bash
# Descargar el script
wget https://raw.githubusercontent.com/tuusuario/damemiip/main/deploy.sh
# O créalo manualmente con nano:
nano deploy.sh
# Pega el contenido del script y guarda (Ctrl+X, Y, Enter)

# Dar permisos de ejecución
chmod +x deploy.sh

# Ejecutar
bash deploy.sh
```

## Paso 4: Subir el Código al VPS

### Opción A: Usando SCP desde tu máquina local

```bash
# Desde tu máquina local (Windows/WSL)
cd /mnt/c/Andy/trabajos/andysoft/damemiip
scp -r package.json index.js root@[IP_DE_TU_VPS]:/var/www/damemiip/
```

### Opción B: Usando Git

```bash
# En el VPS
cd /var/www/damemiip
git clone https://github.com/tuusuario/damemiip.git .
```

### Opción C: Manual (crear archivos directamente en el VPS)

```bash
# En el VPS
cd /var/www/damemiip
nano package.json
# Pega el contenido y guarda

nano index.js
# Pega el contenido y guarda
```

## Paso 5: Instalar Dependencias del Proyecto

```bash
cd /var/www/damemiip
npm install
```

## Paso 6: Configurar PM2

```bash
# Iniciar la aplicación con PM2
pm2 start index.js --name damemiip

# Verificar que está corriendo
pm2 status

# Ver logs (si necesitas)
pm2 logs damemiip

# Configurar PM2 para iniciar al reiniciar el servidor
pm2 startup systemd
# Copia y ejecuta el comando que te muestra

# Guardar la configuración actual
pm2 save
```

## Paso 7: Configurar Nginx

```bash
# Crear el archivo de configuración de Nginx
sudo nano /etc/nginx/sites-available/damemiip

# Pega el contenido del archivo nginx.conf
```

Contenido a pegar:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name getmyip.online www.getmyip.online;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Crear enlace simbólico
sudo ln -s /etc/nginx/sites-available/damemiip /etc/nginx/sites-enabled/

# Eliminar configuración por defecto (opcional)
sudo rm /etc/nginx/sites-enabled/default

# Verificar la configuración
sudo nginx -t

# Reiniciar Nginx
sudo systemctl restart nginx
```

## Paso 8: Instalar Certificado SSL (HTTPS)

```bash
# Instalar certificado SSL con Let's Encrypt
sudo certbot --nginx -d getmyip.online -d www.getmyip.online

# Seguir las instrucciones:
# - Ingresa tu email
# - Acepta los términos
# - Elige si quieres compartir tu email (opcional)
# - Certbot configurará automáticamente HTTPS
```

## Paso 9: Verificar el Firewall

```bash
# Verificar el firewall
sudo ufw status

# Si está inactivo, configurarlo
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## Paso 10: Probar el Servicio

```bash
# Desde tu máquina local
curl https://getmyip.online/

# Deberías ver:
# {"ipv4":"tu.ip.publica","ipv6":null}
```

## Comandos Útiles de PM2

```bash
# Ver estado
pm2 status

# Ver logs en tiempo real
pm2 logs damemiip

# Reiniciar la aplicación
pm2 restart damemiip

# Detener la aplicación
pm2 stop damemiip

# Iniciar la aplicación
pm2 start damemiip

# Eliminar de PM2
pm2 delete damemiip
```

## Actualizar la Aplicación

```bash
# Detener la aplicación
pm2 stop damemiip

# Actualizar el código (si usas Git)
cd /var/www/damemiip
git pull

# O subir archivos nuevos con SCP
# scp index.js root@[IP]:/var/www/damemiip/

# Instalar nuevas dependencias si las hay
npm install

# Reiniciar
pm2 restart damemiip
```

## Solución de Problemas

### Ver logs de la aplicación
```bash
pm2 logs damemiip
```

### Ver logs de Nginx
```bash
sudo tail -f /var/log/nginx/error.log
```

### Verificar que Node.js esté corriendo
```bash
pm2 status
```

### Verificar que Nginx esté corriendo
```bash
sudo systemctl status nginx
```

### Reiniciar Nginx
```bash
sudo systemctl restart nginx
```

### Verificar puerto 3000 en uso
```bash
sudo netstat -tulpn | grep :3000
```

## Monitoreo

### Configurar monitoreo con PM2
```bash
pm2 monitor
```

### Ver uso de recursos
```bash
pm2 monit
```

## Respaldo Automático

```bash
# Crear script de respaldo
sudo nano /root/backup-damemiip.sh
```

Contenido:

```bash
#!/bin/bash
tar -czf /root/damemiip-backup-$(date +%Y%m%d).tar.gz /var/www/damemiip
# Mantener solo últimos 7 días
find /root/damemiip-backup-* -mtime +7 -delete
```

```bash
# Dar permisos
sudo chmod +x /root/backup-damemiip.sh

# Agregar a crontab (diario a las 2 AM)
sudo crontab -e
# Agregar: 0 2 * * * /root/backup-damemiip.sh
```

## Renovación Automática de SSL

Let's Encrypt configura automáticamente la renovación. Para verificar:

```bash
# Verificar timer de renovación
sudo systemctl status certbot.timer

# Probar renovación
sudo certbot renew --dry-run
```
