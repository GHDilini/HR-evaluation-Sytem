# syntax=docker/dockerfile:1
# Clickable prototype: static HTML, CSS and JavaScript served by nginx.
# Runs as a non-root user and listens on port 8080 inside the container.

FROM nginxinc/nginx-unprivileged:1.30.6-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --chown=nginx:nginx *.html *.css *.js /usr/share/nginx/html/

EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:8080/index.html || exit 1
