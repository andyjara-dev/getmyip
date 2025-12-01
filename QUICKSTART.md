# Inicio Rápido - Despliegue en getmyip.online

## Pre-requisitos
- VPS en Vultr con Ubuntu (IP: TU_IP_VPS)
- Dominio: getmyip.online
- Acceso SSH al VPS

## Pasos Rápidos

### 1️⃣ Configurar DNS (5 minutos)

En el panel de tu dominio, crea estos registros:

```
A Record: @ → [IP_DE_TU_VPS]
A Record: www → [IP_DE_TU_VPS]
```

### 2️⃣ Conectar al VPS

```bash
ssh root@[IP_DE_TU_VPS]
```

### 3️⃣ Instalar dependencias

```bash
# Actualizar sistema
apt update && apt upgrade -y

# Instalar Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt install -y nodejs nginx certbot python3-certbot-nginx

# Instalar PM2
npm install -g pm2
```

### 4️⃣ Crear y configurar la aplicación

```bash
# Crear directorio
mkdir -p /var/www/damemiip
cd /var/www/damemiip

# Crear package.json
cat > package.json << 'EOF'
{
  "name": "damemiip",
  "version": "1.0.0",
  "description": "API simple para obtener tu dirección IP",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
EOF

# Crear index.js
cat > index.js << 'EOF'
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.set('trust proxy', true);

function getClientIP(req) {
  const forwarded = req.headers['x-forwarded-for'];
  const ip = forwarded ? forwarded.split(',')[0].trim() : req.ip || req.connection.remoteAddress;
  return ip.replace('::ffff:', '');
}

function isIPv6(ip) {
  return ip.includes(':');
}

app.get('/', (req, res) => {
  const clientIP = getClientIP(req);
  const response = {
    ipv4: null,
    ipv6: null
  };

  if (isIPv6(clientIP)) {
    response.ipv6 = clientIP;
  } else {
    response.ipv4 = clientIP;
  }

  res.json(response);
});

app.listen(PORT, () => {
  console.log(\`Servidor corriendo en http://localhost:\${PORT}\`);
});
EOF

# Instalar dependencias
npm install
```

### 5️⃣ Iniciar con PM2

```bash
pm2 start index.js --name damemiip
pm2 startup systemd
# Ejecuta el comando que te muestra PM2
pm2 save
```

### 6️⃣ Configurar Nginx

```bash
cat > /etc/nginx/sites-available/damemiip << 'EOF'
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
EOF

# Activar sitio
ln -s /etc/nginx/sites-available/damemiip /etc/nginx/sites-enabled/
rm /etc/nginx/sites-enabled/default  # Opcional

# Verificar y reiniciar
nginx -t
systemctl restart nginx
```

### 7️⃣ Configurar Firewall

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
```

### 8️⃣ Instalar SSL (HTTPS)

```bash
certbot --nginx -d getmyip.online -d www.getmyip.online
```

Sigue las instrucciones:
- Ingresa tu email
- Acepta términos
- Certbot configurará HTTPS automáticamente

### 9️⃣ Verificar

```bash
# Desde el VPS
curl http://localhost:3000/

# Desde tu máquina local
curl https://getmyip.online/
```

## ✅ Listo!

Tu API ya está funcionando en: **https://getmyip.online/**

## Comandos Útiles

```bash
# Ver estado
pm2 status

# Ver logs
pm2 logs damemiip

# Reiniciar
pm2 restart damemiip

# Logs de Nginx
tail -f /var/log/nginx/error.log
```

## Actualizar la Aplicación

```bash
cd /var/www/damemiip
# Edita el archivo que necesites
nano index.js
# Reinicia
pm2 restart damemiip
```

Para más detalles, consulta [DEPLOY.md](DEPLOY.md)
