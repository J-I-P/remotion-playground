---
name: video-recheck
description: Claude 複審影片、比對原審核編號及修正證據時使用。
---

執行 [Claude 只讀審核流程](../video-review/SKILL.md) 的複審模式，依
[共用複審規則](../../../.agents/skills/video-recheck/SKILL.md)
與[整集查核規則](../../../.agents/skills/video-review/SKILL.md) 逐項比對。
只回報，不改檔、不發布。

依 [影片協作規則](../../../docs/video-agents.md)，核對關聯影片 Issue。GitHub PR 整集報告末行依規則標記 Video-Review 結論和完整 SHA，僅由 Actions 回填。
