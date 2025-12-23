# -------- DEVELOPMENT / BUILD STAGE --------
  FROM node:alpine AS development

  WORKDIR /usr/src/app
  
  # Copy root package.json files (context is root)
  COPY package.json package-lock.json ./
  RUN npm install
  
  # Copy TypeScript and NestJS config files
  COPY tsconfig.json tsconfig.build.json nest-cli.json ./
  
  # Copy only notifications service code
  COPY apps/notifications /apps/notifications
  COPY libs libs
  
  # Reinstall to link workspace dependencies
  RUN npm install
  
  # Build only this service
  RUN npm run build notifications
  
  
  # -------- PRODUCTION STAGE --------
  FROM node:alpine AS production
  
  WORKDIR /usr/src/app
  
  ENV NODE_ENV=production
  
  COPY package.json package-lock.json ./
  RUN npm install --only=production
  
  # Copy built files from development stage
  COPY --from=development /usr/src/app/dist ./dist
  
  CMD ["node", "dist/apps/notifications/main.js"]
  