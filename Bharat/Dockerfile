FROM node:20-alpine

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

COPY package.json ./
COPY server.js ./
COPY lib ./lib
COPY data ./data
COPY public ./public

EXPOSE 3000
HEALTHCHECK --interval=20s --timeout=4s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
