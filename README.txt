曜一隻 v0.1.0 — GitHub Pages / PWA

部署：解壓縮後把本資料夾內的檔案（含 assets 及 .nojekyll）上傳至一個新的 GitHub repository 根目錄；Settings → Pages → Deploy from a branch → main / (root) → Save。使用 Pages 顯示的網址開啟，iPhone Safari 分享 → 加入主畫面。Android Chrome 選單 → 安裝／加入主畫面。
本機測試：在此資料夾開終端機，執行 python -m http.server 8000，瀏覽 http://localhost:8000。

無 API、無登入、無外部依賴；首次載入成功後可離線。資料存在目前網站來源及裝置的 localStorage；更換手機、網址或清除瀏覽器資料前請匯出 JSON。親密度不因時間扣除，數值自然下降最低停在 30（已低於 30 時不再自然下降），睡眠恢復體力，最多計入 8 小時的離線時間。沒有死亡或任務機制。設定內可關閉自動散步及減少動畫。

素材：已驗收的 GIF 拆成等尺寸透明 WebP 幀條，程式逐幀切換；待機採眨眼測試首幀固定全身並局部合成眼皮，原始去背待機另保留 portrait.webp。走路為鏡像折返，起身未另製。所有互動短句本機生成。手機實機安裝及觸控仍需使用者驗收。
