FROM node:24-alpine

ENV NODE_ENV=production
ENV PORT=10000

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY .sequelizerc ./
COPY src ./src

USER node

EXPOSE 10000

CMD ["sh", "-c", "npx sequelize-cli db:migrate && npm start"]