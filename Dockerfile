FROM node:22-alpine
WORKDIR /app
RUN mkdir -p /app/cache && chown node:node /app/cache
COPY --chown=node:node server.js deck.js themes.js photos.js desk-games.js desk-core.js party-games.js signs.js *-questions.js questions.js geo-shapes.json sign-art.json sign-art.LICENSE.txt ./
COPY --chown=node:node eigene-bilder ./eigene-bilder
COPY --chown=node:node voice ./voice
COPY --chown=node:node public ./public
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s CMD node -e "fetch('http://127.0.0.1:8080/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
