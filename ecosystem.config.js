module.exports = {
  apps: [{
    name: 'damemiip',
    script: 'index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '200M',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/var/log/damemiip-error.log',
    out_file: '/var/log/damemiip-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
  }]
};
