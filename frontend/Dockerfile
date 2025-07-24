
# 1단계: 빌드 스테이지
FROM node:20-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

# 2단계: 실행 스테이지 (Nginx 사용)
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
