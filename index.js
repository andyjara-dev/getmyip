const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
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

app.listen(PORT, '0.0.0.0',() => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Accede a http://localhost:${PORT}/ para obtener tu IP`);
});
