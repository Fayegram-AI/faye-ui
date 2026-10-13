import { defineMessageCatalog } from './messages.js';
/** Simplified Chinese label translations to review and adapt for your application. */
export const simplifiedChineseCatalog = defineMessageCatalog({
    "schemaVersion": 1,
    "locale": "zh-Hans",
    "revision": "1",
    "messages": {
        "firstPage": "第一页",
        "lastPage": "最后一页",
        "selectAll": "全选",
        "close": "关闭",
        "closeDialog": "关闭对话框",
        "dismissNotification": "关闭通知",
        "commands": "命令",
        "searchCommands": "搜索命令…",
        "noCommands": "没有匹配的命令",
        "available": "可选项目",
        "chosen": "已选项目",
        "noItems": "没有项目",
        "add": "添加 →",
        "remove": "← 移除",
        "moveSelected": "将所选项目移至{destination}",
        "moved": "已将 {count} 个项目移至{destination}",
        "clearRating": "清除评分",
        "ratingValue": "{value} / {max}",
        "removeItem": "移除",
        "pagination": "分页",
        "tablePagination": "表格分页",
        "rowsPerPage": "每页行数",
        "previousPage": "上一页",
        "nextPage": "下一页",
        "page": "第 {page} 页",
        "allRows": "所有行",
        "range": "{from}–{to}，共 {total}",
        "unknown": "未知"
    }
});
