export const template = `<!DOCTYPE html>
<html lang="zh-TW">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>極簡短網址產生器</title>
    <meta name="description" content="一鍵將長網址轉換為短連結的極簡工具">
    <!-- 使用現代字體 Inter -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&display=swap" rel="stylesheet">
    <style>
        :root {
            --bg-color: #0f172a; /* 深藍色背景 */
            --glass-bg: rgba(255, 255, 255, 0.05); /* 毛玻璃背景 */
            --glass-border: rgba(255, 255, 255, 0.1); /* 毛玻璃邊框 */
            --primary: #3b82f6; /* 主色調藍色 */
            --primary-hover: #2563eb;
            --text-main: #f8fafc;
            --text-muted: #94a3b8;
        }

        body {
            margin: 0;
            padding: 0;
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: var(--bg-color);
            background-image: radial-gradient(circle at top right, rgba(59, 130, 246, 0.2), transparent 40%),
                              radial-gradient(circle at bottom left, rgba(147, 51, 234, 0.2), transparent 40%);
            font-family: 'Inter', sans-serif;
            color: var(--text-main);
        }

        .container {
            width: 100%;
            max-width: 480px;
            padding: 2.5rem;
            background: var(--glass-bg);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid var(--glass-border);
            border-radius: 24px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            text-align: center;
            animation: fadeIn 0.8s ease-out;
            box-sizing: border-box;
            margin: 1rem;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }

        h1 {
            margin: 0 0 0.5rem 0;
            font-size: 2rem;
            font-weight: 600;
            letter-spacing: -0.025em;
        }

        p {
            color: var(--text-muted);
            margin-bottom: 2rem;
            line-height: 1.5;
        }

        .input-group {
            position: relative;
            margin-bottom: 1.5rem;
        }

        input {
            width: 100%;
            padding: 1rem 1.25rem;
            background: rgba(0, 0, 0, 0.2);
            border: 1px solid var(--glass-border);
            border-radius: 12px;
            color: var(--text-main);
            font-size: 1rem;
            outline: none;
            box-sizing: border-box;
            transition: all 0.3s ease;
        }

        input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
        }

        button {
            width: 100%;
            padding: 1rem;
            background: var(--primary);
            color: white;
            border: none;
            border-radius: 12px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.4);
        }

        button:hover {
            background: var(--primary-hover);
            transform: translateY(-2px);
            box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.4);
        }

        button:active {
            transform: translateY(0);
        }

        button:disabled {
            background: var(--text-muted);
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }

        .result {
            margin-top: 1.5rem;
            padding: 1rem;
            background: rgba(0, 0, 0, 0.3);
            border-radius: 12px;
            display: none;
            align-items: center;
            justify-content: space-between;
            border: 1px solid var(--glass-border);
        }

        .result.show {
            display: flex;
            animation: slideDown 0.4s ease-out;
        }

        @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .short-url {
            color: var(--primary);
            font-weight: 600;
            text-decoration: none;
            word-break: break-all;
            text-align: left;
            margin-right: 1rem;
        }

        .copy-btn {
            width: auto;
            padding: 0.5rem 1rem;
            background: var(--glass-bg);
            box-shadow: none;
            font-size: 0.875rem;
        }

        .copy-btn:hover {
            background: rgba(255, 255, 255, 0.1);
            transform: none;
            box-shadow: none;
        }

        .error {
            color: #ef4444; /* 紅色錯誤提示 */
            margin-top: 1rem;
            font-size: 0.875rem;
            display: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>短網址產生器</h1>
        <p>一鍵將冗長的網址轉換為俐落的短連結</p>

        <div class="input-group">
            <!-- URL 輸入框，加上 required 要求必填 -->
            <input type="url" id="urlInput" placeholder="請貼上您的長網址 (https://...)" required>
        </div>
        
        <button id="shortenBtn" onclick="shortenUrl()">產生短網址</button>
        <div id="errorMsg" class="error"></div>

        <div id="resultBox" class="result">
            <a href="#" id="shortUrlDisplay" class="short-url" target="_blank"></a>
            <button id="copyBtn" class="copy-btn" onclick="copyUrl()">複製</button>
        </div>
    </div>

    <script>
        /**
         * 呼叫後端 API 將長網址轉換為短網址
         */
        async function shortenUrl() {
            const input = document.getElementById('urlInput');
            const btn = document.getElementById('shortenBtn');
            const resultBox = document.getElementById('resultBox');
            const display = document.getElementById('shortUrlDisplay');
            const errorMsg = document.getElementById('errorMsg');
            const longUrl = input.value.trim();

            // 隱藏先前的錯誤與結果
            errorMsg.style.display = 'none';
            resultBox.classList.remove('show');

            if (!longUrl) {
                showError('請輸入網址');
                return;
            }

            // 嘗試解析網址以確認格式合法
            try {
                new URL(longUrl);
            } catch (e) {
                showError('請輸入有效的網址 (需包含 http:// 或 https://)');
                return;
            }

            // 改變按鈕狀態為處理中，防止重複點擊
            btn.disabled = true;
            btn.innerText = '產生中...';

            try {
                // 發送 POST 請求至 Worker 的 API 端點
                const response = await fetch('/api/shorten', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ longUrl })
                });

                const data = await response.json();

                if (response.ok) {
                    // 顯示成功產生的短網址
                    display.href = data.shortUrl;
                    display.innerText = data.shortUrl;
                    resultBox.classList.add('show');
                    input.value = ''; // 清空輸入框
                } else {
                    showError(data.error || '發生錯誤，請稍後再試');
                }
            } catch (error) {
                showError('網路連線錯誤');
            } finally {
                // 恢復按鈕狀態
                btn.disabled = false;
                btn.innerText = '產生短網址';
            }
        }

        /**
         * 顯示錯誤訊息
         */
        function showError(msg) {
            const errorMsg = document.getElementById('errorMsg');
            errorMsg.innerText = msg;
            errorMsg.style.display = 'block';
        }

        /**
         * 一鍵複製短網址到剪貼簿
         */
        async function copyUrl() {
            const display = document.getElementById('shortUrlDisplay');
            const copyBtn = document.getElementById('copyBtn');
            try {
                // 使用 Clipboard API 進行複製
                await navigator.clipboard.writeText(display.innerText);
                const originalText = copyBtn.innerText;
                copyBtn.innerText = '已複製!';
                // 2 秒後恢復按鈕文字
                setTimeout(() => { copyBtn.innerText = originalText; }, 2000);
            } catch (err) {
                alert('複製失敗，請手動選取複製');
            }
        }
    </script>
</body>
</html>\`;
