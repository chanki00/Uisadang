
📌 Project Skill Stack Version
| Skill                  | Version                      |
| ---------------------- | ---------------------------- |
| **Java**               | **17 (Temurin)**             |
| **SpringBoot**         | **3.3.2**                    |
| **PostgreSQL**         | **15**                       |
| **MongoDB**            | **7.0**                      |
| **Redis**              | **7.x**                      |
| **Node.js**            | **18.x**                     |
| **npm**                | **9.x**                      |
| **OpenVidu / LiveKit** | **OpenVidu 3.3.0 (LiveKit)** |
| **Nginx**              | **1.24+**                    |





📌 EC2 포트 번호
| Skill / Service              | Port                 |
| ---------------------------- | -------------------- |
| **Back** (Spring Boot)       | **8080**             |
| **Front** (Vite build 정적서빙)  | **80** *(dev: 3000)* |
| **PostgreSQL**               | **5432**             |
| **MongoDB**                  | **27017**            |
| **Redis**                    | **6379**             |
| **Nginx**                    | **80 / 443**         |
| **OpenVidu/LiveKit (Proxy)** | **5443**             |
| **LiveKit WS(API)**          | **7880**             |
| **LiveKit TCP**              | **7881**             |
| **LiveKit RTP(UDP Range)**   | **7900–7999**        |
| **Ingress (RTMP/WHIP)**      | **1935 / 8085**      |
| **Egress Health**            | **9091**             |


📌 외부 프로그램
| 구분      | 서비스/버전                     | 용도           | 핵심 설정                                                                                                       |
| ------- | -------------------------- | ------------ | ----------------------------------------------------------------------------------------------------------- |
| Media   | OpenVidu 3.3.0 번들(LiveKit) | 스트리밍·발언·녹화   | `openvidu/docker-compose.yaml`, `livekit.yaml`(7880/7881/7900\~7999), `ingress/egress.yaml`(1935/8085/9091) |
| Storage | AWS S3                     | 녹화·첨부 저장     | `AWS_REGION`, `AWS_*`, `AWS_BUCKET`, 버킷 CORS/정책                                                             |
| Auth    | JWT                        | 인증           | `JWT_SECRET` 환경변수 필수                                                                                        |
| OAuth   | Naver/Google(선택)           | 소셜 로그인       | 각 콘솔에서 리다이렉트 URI·도메인 허용                                                                                     |
| Cache   | Redis 7.x                  | 세션/토큰/큐      | `REDIS_HOST/PORT/USER/PASSWORD`                                                                             |
| DB      | PostgreSQL 15              | 영속 데이터       | `POSTGRES_*`                                                                                                |
| NoSQL   | MongoDB 7.x                | 분석/로그/미디어 메타 | `MONGO_URI`                                                                                                 |


📌 EC2 세팅 방법

EC2 서버에서 gitlab 프로젝트 클론

환경변수 : .env.example 참조

docker 사용 기준 루트폴더에서 docker compose up -d
으로 프런트엔드, 백엔드, 젠킨스, PostgreSQL 컨데이너 빌드

/openvidu 폴더에서 docker compose up -d 
으로 caddy-proxy, redis, MongoDB, openvidu, ingress egress openvidu-call, operator 컨테이너 빌드

/recordingServer에서 docker compose up -d
으로 녹화서버 빌드

nginx 세팅

server {
    listen 80;
    server_name i13b109.p.ssafy.io;

    # HTTP 접속시 HTTPS로 리다이렉트
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name i13b109.p.ssafy.io;

    ssl_certificate /etc/letsencrypt/live/i13b109.p.ssafy.io/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/i13b109.p.ssafy.io/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    # 프론트엔드 정적 파일 직접 서빙

    location / {
        root /var/www/html;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # 파일 업로드
    location /uploads/ {
        alias /home/ubuntu/uploads/;
        autoindex on;

        location ~* \.(sh|exe|bat|php|js)$ {
            deny all;
        }
    }

    # 백엔드 API 프록시
    location /api/ {
        proxy_pass http://localhost:8080/;
        rewrite ^/api(/.*)$ $1 break;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";

    }

    # Jenkins 프록시
    location /jenkins/ {
        proxy_pass http://localhost:8081/jenkins/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }


    # MinIO
    location /minio-console/ {
        rewrite ^/minio-console(/.*)$ $1 break;
        proxy_pass http://172.28.0.6:9001/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    # Dashboard
    location /dashboard/ {
        proxy_pass http://172.28.0.7:5000/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # OpenVidu API (REST + WebSocket)
    location /rtc {
        proxy_pass http://127.0.0.1:7880;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /openvidu/ {
        proxy_pass http://127.0.0.1:7880/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # OpenVidu Call Web 앱
    location /call/ {
        proxy_pass http://172.28.0.12:6080/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        try_files $uri $uri/ /index.html;
    }

    # Swagger UI 접근
    location /swagger-ui/ {
        proxy_pass http://localhost:8080/swagger-ui/;
        proxy_set_header Host $host;
    }

    location /v3/api-docs/ {
        proxy_pass http://localhost:8080/v3/api-docs/;
        proxy_set_header Host $host;
    }

        # Recording UI (샘플 페이지: index.html / recordings.html)
    location /recordings-ui/ {
        proxy_pass http://127.0.0.1:6081/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        try_files $uri $uri/ /index.html;
    }

    # Recording API (녹화 시작/중지/목록/스트리밍/삭제)
    location /recordings/ {
        proxy_pass http://127.0.0.1:6081/recordings/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;

        # MP4 바이트 범위 스트리밍을 위해 필요
        proxy_set_header Range $http_range;
        proxy_set_header If-Range $http_if_range;
    }

        # LiveKit / Egress Webhook (HTTPS로 수신 → 백엔드에 전달)
    location = /livekit/webhook {
        proxy_pass http://localhost:8080/livekit/webhook;
        proxy_http_version 1.1;

        # 권장: 헤더/원격IP/프로토콜 전달
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # egress가 느린 네트워크일 때 대비(타임아웃 완화)
        proxy_read_timeout 30s;
        proxy_send_timeout 30s;

        # 보안: POST만 허용 (원하면 주석 해제)
        # limit_except POST { deny all; }
    }
}


📌 CI/CD (jenkins)

#!/bin/bash
set -e

echo "[🔍] 현재 Jenkins 작업 디렉토리 확인"
pwd
ls -al

# EC2 원격 경로
REMOTE_HOST="ubuntu@i13b109.p.ssafy.io"
REMOTE_WEB_PATH="/var/www/html"

JENKINS_BUILD_OUTPUT="/var/jenkins_home/frontend-dist"
CONTAINER_HTML_PATH="/usr/share/nginx/html"

FRONT_IMAGE="deploy-frontend"
BACK_IMAGE="deploy-backend"

echo "============================================================="
echo "로컬 컨테이너 먼저 정리"
echo "============================================================="

# 해당 이미지 기반 컨테이너 제거
echo "컨테이너 정지 및 삭제"
docker stop backend || true
docker rm backend || true
docker stop frontend || true
docker rm frontend || true

echo "============================================================="
echo "기존 이미지 제거 시작"
echo "============================================================="

docker rmi $FRONT_IMAGE || true
docker rmi $BACK_IMAGE || true

echo "============================================================="
echo "EC2로 docker-compose 재배포 시작"
echo "============================================================="

echo "최신 이미지로 프론트+백엔드 컨테이너 재구동"
docker compose build --no-cache frontend backend
docker compose up -d frontend backend
docker network connect openvidu-community backend
docker network connect s13p11b109_default backend




echo "============================================================="
echo "Jenkins 워크스페이스 디렉토리 준비"
echo "============================================================="
mkdir -p $JENKINS_BUILD_OUTPUT
rm -rf $JENKINS_BUILD_OUTPUT/*

echo "============================================================="
echo "프론트 컨테이너에서 정적 파일 추출 중..."
echo "============================================================="
docker cp "frontend:$CONTAINER_HTML_PATH/." "$JENKINS_BUILD_OUTPUT/"

echo "============================================================="
echo "EC2 기존 정적 파일 삭제 중..."
echo "============================================================="
ssh -o StrictHostKeyChecking=no $REMOTE_HOST "sudo rm -rf $REMOTE_WEB_PATH/*"

echo "============================================================="
echo "Jenkins → EC2 정적 파일 전송"
echo "============================================================="
scp -r -o StrictHostKeyChecking=no $JENKINS_BUILD_OUTPUT/* $REMOTE_HOST:/home/ubuntu/dist

echo "============================================================="
echo " EC2 내부에서 파일 이동"
echo "============================================================="
ssh -o StrictHostKeyChecking=no $REMOTE_HOST << EOF
  sudo rm -rf $REMOTE_WEB_PATH/*
  sudo mv /home/ubuntu/dist/* $REMOTE_WEB_PATH/
  rm -rf /home/ubuntu/dist
EOF



