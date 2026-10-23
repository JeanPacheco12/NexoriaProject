FROM node:24-slim

WORKDIR /app

COPY package*.json ./

RUN npm ci --omit=dev

COPY index.js db.js ./
COPY routes ./routes

ENV NODE_ENV=production

EXPOSE 8080

CMD ["npm", "start"]