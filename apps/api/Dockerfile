FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY prisma ./prisma/

RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 4001

# Database sync karke server start karne ke liye production command
CMD ["sh", "-c", "npx prisma db push --schema prisma/schema.prisma && npx ts-node src/index.ts"]