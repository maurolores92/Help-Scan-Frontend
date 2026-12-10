FROM node:26-alpine

WORKDIR /app

# Instalar PNPM fijado a la versión del lockfile (Node 26 ya no incluye corepack)
RUN npm install -g pnpm@12.16.1

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml* .npmrc* ./
COPY scripts/ ./scripts/

RUN pnpm install --frozen-lockfile

COPY . .

# Para desarrollo usamos PNPM
CMD ["pnpm", "run", "dev"]
