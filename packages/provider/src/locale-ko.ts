import { defineMessageCatalog } from './messages.js';
/** Korean label translations to review and adapt for your application. */
export const koreanCatalog = defineMessageCatalog({
    "schemaVersion": 1,
    "locale": "ko",
    "revision": "1",
    "messages": {
        "firstPage": "첫 페이지",
        "lastPage": "마지막 페이지",
        "selectAll": "모두 선택",
        "close": "닫기",
        "closeDialog": "대화 상자 닫기",
        "dismissNotification": "알림 닫기",
        "commands": "명령",
        "searchCommands": "명령 검색…",
        "noCommands": "일치하는 명령이 없습니다",
        "available": "선택 가능한 항목",
        "chosen": "선택한 항목",
        "noItems": "항목이 없습니다",
        "add": "추가 →",
        "remove": "← 제거",
        "moveSelected": "{destination}에 선택한 항목 이동",
        "moved": "{destination}에 항목 {count}개를 이동했습니다",
        "clearRating": "평점 지우기",
        "ratingValue": "{max}점 만점에 {value}점",
        "removeItem": "제거",
        "pagination": "페이지 탐색",
        "tablePagination": "표 페이지 탐색",
        "rowsPerPage": "페이지당 행 수",
        "previousPage": "이전 페이지",
        "nextPage": "다음 페이지",
        "page": "{page}페이지",
        "allRows": "모든 행",
        "range": "전체 {total} 중 {from}–{to}",
        "unknown": "알 수 없음"
    }
});
