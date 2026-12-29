# UploadCallLong 實測證據

狀態：**尚未執行**。這裡只有腳本，沒有任何結果。

要回答的問題：同一條路上有人上傳大檔案時，旁邊的視訊要多等多久？隊伍長短、分開排、上傳限速、頻寬加倍，各有什麼影響？

條件和指標都寫在 `run_experiment.py` 開頭，在看到結果之前就決定。不論結果如何都全部保留，參數不因結果而調整。

```text
sudo python3 docs/evidence/UploadCallLong/run_experiment.py --quick   # 約 1 分鐘，只確認能跑
sudo python3 docs/evidence/UploadCallLong/run_experiment.py           # 約 8 分鐘，正式結果
```
