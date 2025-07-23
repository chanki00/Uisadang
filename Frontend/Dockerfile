# 1단계: Build Stage
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .
RUN npm run build

# 2단계: Serve Stage
FROM nginx:alpine

# 빌드된 정적 파일을 nginx 기본 경로로 복사
COPY --from=build /app/dist /usr/share/nginx/html

# nginx 기본 설정 파일 덮어쓰기 (필요 시)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
