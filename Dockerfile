FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY images /usr/share/nginx/html/images
COPY js /usr/share/nginx/html/js
# The static source stays usable on GitHub Pages until DNS switches over.
RUN sed -i \
    -e 's|https://diottodev\.github\.io/nrdev/|https://nicodiotto.work/|g' \
    -e 's|https://puxacomanda\.vercel\.app/|https://puxacomanda.nicodiotto.work/|g' \
    -e 's|https://www\.npmjs\.com/package/@diottodev/runic|https://runic.nicodiotto.work/|g' \
    -e 's|Ver no npm ↗|Abrir Runic ↗|g' \
    /usr/share/nginx/html/index.html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=4s --start-period=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/health || exit 1
