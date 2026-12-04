# Docker — Frontend Next.js (app de formatacao ABNT)
FROM node:26-alpine

WORKDIR /app

ENV NEXT_PUBLIC_API_BASE=http://localhost:8000 \
    PORT=3000

COPY package.json ./
RUN npm install --no-audit --no-fund --include=dev

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
