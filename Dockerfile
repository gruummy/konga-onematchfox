FROM node:14.18-alpine

COPY . /app

WORKDIR /app

RUN apk upgrade --update \
    && apk add bash git ca-certificates 

RUN npm install -g npm@8 \
    && npm install -g bower \
    && npm --unsafe-perm --production install 

RUN apk del git \
    && rm -rf /var/cache/apk/* \
    /app/.git \
    /app/screenshots \
    /app/test 

RUN adduser -H -S -g "Konga service owner" -D -u 1200 -s /sbin/nologin konga \
    && mkdir /app/kongadata /app/.tmp \
    && chown -R 1200:1200 /app/views /app/kongadata /app/.tmp

EXPOSE 1337

VOLUME /app/kongadata

ENTRYPOINT ["/app/start.sh"]
