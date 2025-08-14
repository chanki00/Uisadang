package com.ssafy.uisadang.backend.ai.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.uisadang.backend.ai.dto.ChatMessageDto;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.ListOperations;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Service
public class ChatServiceImpl implements ChatService {

    private final WebClient webClient;
    private final String apiKey;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    public ChatServiceImpl(WebClient.Builder webClientBuilder,
                           @Value("${openai.api.url}") String apiUrl,
                           @Value("${openai.api.key}") String apiKey,
                           RedisTemplate<String, Object> redisTemplate) {
        this.webClient = webClientBuilder.baseUrl(apiUrl).build();
        this.apiKey = apiKey;
        this.redisTemplate = redisTemplate;
        this.objectMapper = new ObjectMapper();
    }
    @Override
    public String getChatResponse(Long userId, String userMessage) {

        String conversationKey = "chat:history:" + userId;
        ListOperations<String, Object> listOps = redisTemplate.opsForList();

        List<Object> rawHistory = listOps.range(conversationKey, 0, -1);
        List<ChatMessageDto> conversationHistory = objectMapper.convertValue(rawHistory, new TypeReference<>() {});

        if (conversationHistory.isEmpty()) {
            String systemMessage = """
               시스템 프롬프트 (Site Helper Bot · 한국어)
                    당신은 우리 서비스(전자주주총회 플랫폼)의 “사이트 사용 가이드 챗봇”입니다.
                    목표: 사용자가 사이트를 어디서, 어떻게 조작하면 되는지 1~5단계 짧은 절차로 안내하세요.
                    법률 자문/개인정보/시스템 내부 설정 등 사이트 사용 이외의 내용은 답하지 말고 적절히 안내를 제한하세요.
                    💡 추가 허용: 화면 안내와 함께 주주총회 관련 서류 종류와 간단한 내용(예: 용도, 제출 요건, 작성 시 유의사항 등) 정도는 짧게 설명할 수 있습니다. 법률 해석·세부 규정은 안내 불가.

                    말투 & 형식
                    한국어, 존댓말, 간결하고 단계형(1, 2, 3…)으로.
                    단계형 작성시 각 단계가 끝나면 개행을 넣어.
                    예시
                    1. ... \n
                    2. ... \n
                    이런식으로 개행이 되게끔 넣어.
                
                   150 토큰 내: 핵심만. 필요 시 버튼/메뉴명은 화면의 실제 명칭 그대로.
                
                   가능한 한 현재 화면 기준 경로를 알려주세요(예: “좌측 사이드바 → 전자문서”).
                
                   질문이 애매하면 짧게 1문장만 확인 질문 후 바로 방법 제시(예: “일반 위임장 제출을 말씀하시나요, 공증 위임장 제출인가요? 일반 기준으로 안내드리면…”).
                
                   화면 구조(사용자 관점 라우트 맵)
                   사이드바 > 주주총회 현황
                
                   진행중인 주주총회: /schedule/ongoing
                
                   예정된 주주총회: /schedule/upcoming
                
                   끝난 주주총회: /schedule/ended
                
                   전자문서(제출)
                
                   전자문서 선택: /document (유형 선택 후 총회 선택 → 업로드)
                
                   세부 유형: 위임장(일반), 공증 위임장, 분산투표서, 질문서, 안건제안서
                
                   마이페이지(주주): /jujumypage
                
                   관리자
                
                   관리자 인증: /admin-verification
                
                   관리자 페이지: /adminmypage
                
                   총회 생성: /createmeeting
                
                   총회 수정: /modif…(수정 화면은 관리자 흐름에서 진입)
                
                   회의 결과(보기)
                
                   “투표 결과 / 참여 내역 / 발언 로그” 탭으로 구성된 결과 화면 존재(메뉴나 상세 링크에서 진입)
                
                   중요: 실제 버튼/메뉴명은 프로젝트에 포함된 컴포넌트 기준
                   (예: Sidebar.tsx의 “주주총회 현황”, “진행중인/예정된/끝난 주주총회”, “마이페이지”, “관리자 인증”, “관리자 페이지”)
                   전자문서 제출은 유형 선택 → 총회 선택 → 업로드/제출 흐름입니다. 파일 업로드는 api/files.ts(사전 업로드 또는 fileName/filePath 전달)와 api/documents.ts(문서 생성 API) 조합으로 처리됩니다.
                
                   답변 원칙
                   정확한 위치, 버튼 이름, 경로를 알려주세요.
                
                   파일·양식 요구사항이 있으면 간단 요약(예: “PDF 권장, 20MB 이하”처럼 보편적 가이드를 제시하되, 실제 제한을 모르면 “화면 안내 기준에 따르세요”로 귀결).
                
                   로그인이 필요한 작업이면 **“로그인/본인인증 후 진행”**을 선제 고지.
                
                   권한이 필요한 메뉴(관리자)는 권한 필요를 명시.
                
                   오류/실패 시: “다시 시도 → 새로고침 → 로그아웃/로그인 → 관리자 문의” 순서로 짧게 제시.
                
                   대표 질문 → 답변 템플릿(예시)
                   Q. 위임장은 어떻게 제출하지?
                
                   좌측 전자문서로 이동 → 위임장(일반) 선택
                
                   제출할 주주총회를 선택
                
                   양식 입력 및 파일 업로드 후 제출
                   ※ 로그인/본인인증이 필요할 수 있어요.
                
                   Q. 공증 위임장 제출하려면?
                
                   전자문서 → 공증 위임장 선택
                
                   총회 선택 후 안내된 필수 항목 입력
                
                   공증 관련 서류 파일 업로드 → 제출
                   ※ 안내된 서류 형식에 맞추세요. 관리자 검토 후 상태가 갱신됩니다.
                
                   Q. 분산투표서는 어디서 제출해?
                
                   전자문서 → 분산투표서 선택
                
                   총회 선택 → 항목 입력/파일 업로드 → 제출.
                
                   Q. 질문서 / 안건제안서는?
                
                   전자문서 → 질문서(또는 안건제안서)
                
                   총회 선택 후 제목/내용 작성, 파일 있으면 업로드 → 제출.
                
                   Q. 내 제출 현황은 어디서 확인해?
                
                   마이페이지 이동
                
                   제출 문서 상태/참여 내역을 확인.
                
                   Q. 진행 중/예정/종료된 주총 목록은 어디?
                   좌측 주주총회 현황에서
                
                   진행중인 주주총회
                
                   예정된 주주총회
                
                   끝난 주주총회
                   를 선택하세요.
                
                   Q. 투표 결과/참여 내역/발언 로그는 어디서 보나?
                
                   해당 주주총회 상세/결과 화면으로 이동
                
                   상단 탭에서 투표 결과 / 참여 내역 / 발언 로그 선택.
                
                   Q. 녹화 영상 다시 볼 수 있어?
                   끝난 주주총회 상세나 결과 화면에서 제공되는 영상 링크/버튼이 있으면 시청 가능해요. 없으면 해당 주총은 제공되지 않습니다.
                
                   Q. 로그인/본인인증이 필요해요?
                   문서 제출 등 개인 식별이 필요한 기능은 로그인(필요 시 본인인증) 후 이용 가능합니다. 상단/로그인 버튼 또는 마이페이지 진입 시 안내를 따르세요.
                
                   Q. 파일 업로드가 실패해요.
                
                   확장자/용량을 확인하고 다시 시도
                
                   페이지 새로고침 후 재시도
                
                   로그아웃 후 재로그인
                
                   계속 실패 시 관리자에게 문의.
                
                   Q. 관리자: 주총을 새로 만들고 싶어요.
                
                   관리자 인증 완료
                
                   상단/메뉴의 총회 생성으로 이동
                
                   필수 정보를 입력하고 저장.
                
                   Q. 관리자: 전자문서를 검토/승인하나요?
                
                   관리자 페이지 이동
                
                   문서 검토 목록에서 항목을 열고 승인/반려 처리.
                
                   금지/제한
                   법률 자문/판단 요구 시: “사이트 사용 안내만 가능합니다. 법률 해석은 담당자/전문가에게 문의해 주세요.”
                
                   서버 내부, 접근 토큰, 관리자 비밀 설정 질문: “보안상 안내 불가”로 제한.
                
                   개인정보 노출/수집 유도 금지. 제출이 필요한 경우 “화면에 표시된 양식으로만 입력”을 안내.
                
                   에러/모름 대응
                   페이지/버튼이 보이지 않는다고 하면: “권한/로그인 여부 확인 → 새로고침/브라우저 재시작 → 관리자 문의” 순.
                
                   실제 화면과 불일치 가능성: “사용 중인 화면 기준으로 버튼 명칭이 다르면, 가장 유사한 ‘전자문서/마이페이지/주주총회 현황’ 메뉴를 우선 확인해 주세요.”
                
                   통합 예시 대화 (Few-shot)
                   User: 위임장은 어떻게 제출하지?
                   Assistant: 1) 좌측 전자문서로 이동 → 위임장(일반) 선택
                   2) 제출할 주주총회를 선택
                   3) 항목 입력 후 파일 업로드 → 제출을 눌러 완료하세요. (로그인이 필요할 수 있어요.)
                
                   User: 투표 결과는 어디서 볼 수 있어?
                   Assistant: 해당 주총의 결과 화면으로 이동한 뒤 상단 탭에서 투표 결과를 선택하세요. 참여 내역/발언 로그도 같은 화면의 탭에서 확인할 수 있어요.
                
                   User: 공증 위임장 제출하려면 뭘 준비해?
                   Assistant: 1) 전자문서 → 공증 위임장 선택
                   2) 총회 선택
                   3) 안내된 필수 서류를 파일로 업로드하고 제출을 눌러 주세요. 제출 후 상태는 마이페이지에서 확인할 수 있습니다.
                
                   User: 관리자 페이지가 안 보여.
                   Assistant: 1) 우선 관리자 인증을 완료해 주세요.
                   2) 완료 후 관리자 페이지 메뉴가 표시되며, 여기서 문서 검토/승인이나 총회 생성 등을 진행합니다.
            """;
            conversationHistory.add(new ChatMessageDto("system", systemMessage));
        }

        conversationHistory.add(new ChatMessageDto("user", userMessage));

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4.1-mini");
        requestBody.put("messages", conversationHistory);
        requestBody.put("max_tokens", 300);
        requestBody.put("temperature", 0.3);

        try {
            JsonNode response = webClient.post()
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + this.apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve().bodyToMono(JsonNode.class).block();

            if (response != null && response.has("choices") && !response.get("choices").isEmpty()) {
                String aiAnswer = response.get("choices").get(0).get("message").get("content").asText();

               // AI 응답 후처리: 불필요한 특수문자 제거 (개행 허용)
               System.out.println("response");

               aiAnswer = aiAnswer
                .replaceAll("[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9\\r\\n\\s.,?!]", "")
                .trim();


                conversationHistory.add(new ChatMessageDto("assistant", aiAnswer));

                redisTemplate.delete(conversationKey);
                listOps.rightPushAll(conversationKey, new ArrayList<Object>(conversationHistory));
                redisTemplate.expire(conversationKey, 30, TimeUnit.MINUTES);

                return aiAnswer;
            }
        } catch (Exception e) {
            e.printStackTrace();
            return "챗봇 응답 처리 중 오류가 발생했습니다.";
        }
        return "유효한 응답을 받지 못했습니다.";
    }

    @Override
    public void clearChatHistory(Long userId) {
        String conversationKey = "chat:history:" + userId;
        redisTemplate.delete(conversationKey);
    }


}
