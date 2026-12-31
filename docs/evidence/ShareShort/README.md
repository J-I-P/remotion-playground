# ShareShort 查證紀錄

## 觀點

「整個地址一起擋，不公平」是作者的回答。作者對「換成你是網站，會怎麼做？」的回答是不知道，所以片尾把這一題留給觀眾。小點被擋的故事和片中的兩種做法，是製作時補的。

## 實測：地址有沒有被換掉

`python3 docs/evidence/ShareShort/measure.py`，結果在 [result.json](result.json)。2026-12-31 在一台 Mac、一個家用網路上，用 3 個新的連線各問 2 個公開的 STUN 伺服器。

- 地址 6 次都被換掉，外面看到的都是同一個地址
- 號碼（連接埠）6 次都沒有變，所以拿掉舊版「再配一個號碼」的說法
- 沒有記錄地址本身。只代表這一個網路，沒有測兩台裝置撞到同一個號碼的情況，也沒有實測被網站擋住

## 來源

| 片中的說法 | 來源 |
| --- | --- |
| 共用的地址被限制的次數是 3 倍 | [Cloudflare，2025-10-29](https://blog.cloudflare.com/detecting-cgn-to-reduce-collateral-damage/)，讀過原文。比較的是判定為 CGNAT 的地址和其他地址，「限制」是 rate limiting |
| 上百個不認識的人共用一個 | 同上：一個地址可能代表幾百到幾千個用戶 |
| 一個人搗亂，整個地址可能一起被擋 | 同上，[RFC 6269](https://www.rfc-editor.org/rfc/rfc6269#section-13.1) 第 13.1 節 |
| 信出門時換地址 | 實測、[RFC 3022](https://www.rfc-editor.org/rfc/rfc3022) |
| 先請可疑的人證明不是機器人 | [Cloudflare 的限速建議](https://developers.cloudflare.com/waf/rate-limiting-rules/best-practices/)，只看過搜尋摘要 |
| 在同一個地址裡分辨不同的人 | [Cloudflare 的 IP with NAT support](https://developers.cloudflare.com/waf/rate-limiting-rules/parameters/)，可能用 cookie 分辨。清掉 cookie 的人會分辨不出來 |

## 相似影片

2026-12-31 搜尋 YouTube。只讀過標題和說明，沒有逐支看完，也沒有取用內容。

| 影片 | 長度 | 觀看 | 說明裡的重點 |
| --- | --- | --- | --- |
| [NAT Explained（Unveil Works）](https://www.youtube.com/watch?v=sVOXJwcRmew) | 59 秒 | 1,967 | 路由器換地址、記小抄 |
| [20 Devices, ONE Address?!（The Hidden Systems）](https://www.youtube.com/watch?v=2-joJQ8v7MQ) | 72 秒 | 213 | 共用地址，號碼像房號 |
| [How 1000 Strangers Share Your IP（The Concept Caviar）](https://www.youtube.com/watch?v=hEoBsf0K0Nc) | 134 秒 | 995 | 電信公司的第二層共用 |
| [CGNAT Explained（Druski AI）](https://www.youtube.com/watch?v=Rtkn0CBb-EU) | 84 秒 | 174 | 和上百個陌生人共用，也提到有人搗亂會波及別人 |
| [Can a Stranger's Google Searches Trigger Your CAPTCHA?（BTW Media）](https://www.youtube.com/watch?v=gyAk2K_bdcQ) | 45 秒 | 7 | 最接近本集：陌生人的搜尋讓你也要證明是真人 |

多數停在「路由器怎麼查表」。被別人連累這一點，後兩支也有講，不是本集獨有。這次搜尋沒有找到講這一點的繁體中文短片。本集多了作者的看法、研究數字、自己的實測，和留給觀眾的問題。

## 簡化

- 家裡和電信公司的共用是兩層，片中只畫一台。不是每家電信公司都這樣做。
- 「擋」包含限制次數和完全擋掉，研究量的是限制次數。
- 被網站擋住還有很多別的原因。
- 沒有提回信怎麼找到你，只寫在文案裡。沒有提 IPv6，文案有寫。
- 片中的 203.0.113.7 是保留給範例用的地址（[RFC 5737](https://www.rfc-editor.org/rfc/rfc5737)）。
