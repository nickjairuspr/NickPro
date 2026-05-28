module.exports = {
  apps: [
    {
      name: "animanga-api",
      script: "./artifacts/api-server/dist/index.mjs",
      instances: "max",
      exec_mode: "cluster",
      env: {
        NODE_ENV: "production",
        PORT: 8080,
        BASE_PATH: "/api",
        SESSION_SECRET: process.env.SESSION_SECRET,
      },
      error_file: "./logs/api-error.log",
      out_file: "./logs/api-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      max_memory_restart: "512M",
      restart_delay: 3000,
      autorestart: true,
    },
    {
      name: "animanga-web",
      script: "npx",
      args: "serve -s artifacts/animanga/dist/public -l 3000",
      env: {
        NODE_ENV: "production",
      },
      error_file: "./logs/web-error.log",
      out_file: "./logs/web-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      autorestart: true,
    },
  ],
};
