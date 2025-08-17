본 문서는 GitLab 소스 클론 후 즉시 빌드·배포가 가능하도록 실행 환경, 외부 서비스, DB 복구, 시연 절차를 정리한다.
대상 시스템: 전자 주주총회 서비스 의사당

FE: React 18 + Vite 4 + TypeScript 5

BE: Spring Boot 3.3.2 (Java 17, JPA)

Media: OpenVidu 3.3.0 번들 내 LiveKit 서버(egress/ingress 포함)

DB: PostgreSQL (+ MongoDB 사용), Cache: Redis

Object Storage: AWS S3 (또는 MinIO 호환)

1. 클론 후 빌드·배포 (A 항목 정리)
   1-1. 사용 기술/버전/포트
   구분 값
   JDK Java 17 (Temurin 권장)
   Spring Boot 3.3.2
   빌드 Gradle (bootJar → app.jar)
   Frontend React 18.3.1, Vite 4.5.14, TS 5.8.x
   LiveKit/OpenVidu OpenVidu 3.3.0 번들 / LiveKit 7880(WS), 7881(TCP), 7900~7999(UDP)
   Port (기본) FE 80↔3000, BE 8080, PG 5432, Mongo 27017, Redis 6379, LiveKit 7880/7881/7900-7999, Ingress 1935/8085, Egress Health 9091, Proxy 5443

BE server.port=8080 (backend/src/main/resources/application.yml),
LiveKit 포트/웹훅 등은 openvidu/livekit.yaml, openvidu/ingress.yaml, openvidu/egress.yaml에 정의됨.

1-2. 환경변수(외부 .env 로드) (B 항목 정리)

앱은 .env를 Spring/React/Node에서 공통 사용. 샘플은 exec/.env.example 참고.

주요 키

DB: POSTGRES_URL, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_DB

Mongo: MONGO_URI

Redis: REDIS_HOST, REDIS_PORT, REDIS_USERNAME, REDIS_PASSWORD

Auth/JWT: JWT_SECRET

OAuth(사용 시): NAVER_CLIENT_ID, NAVER_SECRET, GOOGLE_CLIENT_ID, GOOGLE_SECRET, KAKAO_CLIENT_ID

Media: LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET

Storage: AWS*REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_BUCKET (또는 MINIO*_, S3\__)

Front/Back URL: VITE_FRONTEND_BASE_URL, VITE_BACKEND_BASE_URL

녹화경로: RECORDINGS_PATH, RECORDING_BASE(선택)

Recording Server(Node): SERVER_PORT, S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY, S3_SECRET_KEY

Spring은 application.yml에 config.import: optional:file:.env[.properties]로 .env를 로드.
