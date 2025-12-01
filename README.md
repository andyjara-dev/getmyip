# Dame Mi IP

API simple para obtener tu dirección IP pública.

## Características

- Detecta automáticamente IPv4 e IPv6
- Respuesta en formato JSON
- Compatible con proxies y balanceadores de carga

## Instalación

```bash
npm install
```

## Uso

### Iniciar el servidor

```bash
npm start
```

El servidor se iniciará en `http://localhost:3000` por defecto.

### Cambiar el puerto

```bash
PORT=8080 npm start
```

## API

### GET /

Retorna la dirección IP del cliente en formato JSON.

**Ejemplo de respuesta IPv4:**

```json
{
  "ipv4": "192.168.1.100",
  "ipv6": null
}
```

**Ejemplo de respuesta IPv6:**

```json
{
  "ipv4": null,
  "ipv6": "2001:0db8:85a3:0000:0000:8a2e:0370:7334"
}
```

## Ejemplo de uso

```bash
# Local
curl http://localhost:3000/

# Producción
curl https://getmyip.online/
```

## Despliegue

### VPS (Vultr, DigitalOcean, AWS, etc.)

Para despliegue completo en VPS con Nginx y SSL, consulta [DEPLOY.md](DEPLOY.md)

### Otras plataformas

Este proyecto puede ser desplegado en cualquier plataforma que soporte Node.js:

- Railway
- Vercel
- Netlify
- Heroku
- Render

Simplemente configura la variable de entorno `PORT` si es necesario.
