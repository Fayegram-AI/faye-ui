import { defineMessageCatalog } from './messages.js';
/** Traditional Chinese label translations to review and adapt for your application. */
export const traditionalChineseCatalog = defineMessageCatalog({
    "schemaVersion": 1,
    "locale": "zh-Hant",
    "revision": "1",
    "messages": {
        "firstPage": "第一頁",
        "lastPage": "最後一頁",
        "selectAll": "全選",
        "close": "關閉",
        "closeDialog": "關閉對話框",
        "dismissNotification": "關閉通知",
        "commands": "命令",
        "searchCommands": "搜尋命令…",
        "noCommands": "沒有符合的命令",
        "available": "可選項目",
        "chosen": "已選項目",
        "noItems": "沒有項目",
        "add": "新增 →",
        "remove": "← 移除",
        "moveSelected": "將所選項目移至{destination}",
        "moved": "已將 {count} 個項目移至{destination}",
        "clearRating": "清除評分",
        "ratingValue": "{value} / {max}",
        "removeItem": "移除",
        "pagination": "分頁",
        "tablePagination": "表格分頁",
        "rowsPerPage": "每頁列數",
        "previousPage": "上一頁",
        "nextPage": "下一頁",
        "page": "第 {page} 頁",
        "allRows": "所有列",
        "range": "{from}–{to}，共 {total}",
        "unknown": "未知"
    }
});
