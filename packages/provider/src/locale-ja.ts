import { defineMessageCatalog } from './messages.js';
/** Japanese label translations to review and adapt for your application. */
export const japaneseCatalog = defineMessageCatalog({
    "schemaVersion": 1,
    "locale": "ja",
    "revision": "1",
    "messages": {
        "firstPage": "最初のページ",
        "lastPage": "最後のページ",
        "selectAll": "すべて選択",
        "close": "閉じる",
        "closeDialog": "ダイアログを閉じる",
        "dismissNotification": "通知を閉じる",
        "commands": "コマンド",
        "searchCommands": "コマンドを検索…",
        "noCommands": "一致するコマンドがありません",
        "available": "選択可能な項目",
        "chosen": "選択済みの項目",
        "noItems": "項目がありません",
        "add": "追加 →",
        "remove": "← 削除",
        "moveSelected": "選択した項目を{destination}へ移動",
        "moved": "{count}件の項目を{destination}へ移動しました",
        "clearRating": "評価をクリア",
        "ratingValue": "{max}点中{value}点",
        "removeItem": "削除",
        "pagination": "ページ切り替え",
        "tablePagination": "表のページ切り替え",
        "rowsPerPage": "ページあたりの行数",
        "previousPage": "前のページ",
        "nextPage": "次のページ",
        "page": "{page}ページ",
        "allRows": "すべての行",
        "range": "全{total}件中{from}–{to}件",
        "unknown": "不明"
    }
});
