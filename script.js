// --- 1. 获取 DOM 元素 ---
const passwordDisplay = document.getElementById('password-display');
const copyBtn = document.getElementById('copy-btn');
const lengthEl = document.getElementById('length');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateBtn = document.getElementById('generate-btn');

// --- 2. 定义字符集 ---
const charSets = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// --- 3. 辅助函数：获取随机字符 ---
function getRandomChar(str) {
    return str[Math.floor(Math.random() * str.length)];
}

// (!!! 关键：经典复制回退函数 !!!)
function copyFallback(text) {
    // 1. 创建一个临时的 textarea
    const textArea = document.createElement('textarea');
    textArea.value = text;
    
    // 2. 将其设置为不可见
    textArea.style.position = 'fixed';
    textArea.style.top = 0;
    textArea.style.left = 0;
    textArea.style.width = '1px'; // 确保可聚焦
    textArea.style.height = '1px'; // 确保可聚焦
    textArea.style.opacity = 0;
    textArea.style.pointerEvents = 'none';

    // 3. 添加到 DOM
    document.body.appendChild(textArea);
    
    // 4. 聚焦并选中内容
    textArea.focus();
    textArea.select();

    let success = false;
    try {
        // 5. 执行复制命令 (这是同步的)
        success = document.execCommand('copy');
    } catch (err) {
        console.error('Fallback copy failed:', err);
    }

    // 6. 移除临时元素
    document.body.removeChild(textArea);
    return success;
}

// --- 4. 核心：生成密码函数 ---
function generatePassword() {
    validateLengthInput();
    const length = +lengthEl.value; 
    let allowedChars = '';
    let password = [];

    if (uppercaseEl.checked) allowedChars += charSets.uppercase;
    if (lowercaseEl.checked) allowedChars += charSets.lowercase;
    if (numbersEl.checked) allowedChars += charSets.numbers;
    if (symbolsEl.checked) allowedChars += charSets.symbols;

    if (allowedChars === '') {
        alert('请至少选择一种字符类型！');
        return '';
    }
    
    for (let i = 0; i < length; i++) {
        password.push(getRandomChar(allowedChars));
    }
    return password.join('');
}


// --- 5. 复制到剪贴板函数 (!!! 包含回退逻辑 !!!) ---
async function copyToClipboard() {
    const password = passwordDisplay.value;
    if (!password) {
        alert('没有可复制的密码！');
        return;
    }

    // 统一的成功反馈
    const showSuccessFeedback = () => {
        const originalText = copyBtn.innerText;
        copyBtn.innerText = '已复制!';
        copyBtn.style.backgroundColor = 'var(--ks-green-success)';
        copyBtn.style.borderColor = 'var(--ks-green-success)';
        setTimeout(() => {
            copyBtn.innerText = originalText;
            copyBtn.style.backgroundColor = 'var(--ks-text-secondary)';
            copyBtn.style.borderColor = 'var(--ks-text-secondary)';
        }, 2000); 
    };

    // 统一的失败反馈 (只有当两种方法都失败时才调用)
    const showFailFeedback = () => {
        console.error('所有复制方法均失败');
        alert('复制失败！'); // 这就是你看到的弹窗
    };

    // 尝试使用现代 API (navigator.clipboard)
    // 检查 navigator.clipboard 是否存在 (在 HTTPS 下它应该存在)
    if (navigator.clipboard) {
        try {
            // (!!!) 这一行在夸克/荣耀上可能会失败
            await navigator.clipboard.writeText(password);
            showSuccessFeedback();
        } catch (err) {
            // (!!!) 失败后，我们进入 catch 块，并尝试回退
            console.warn('现代 API 复制失败, 尝试回退:', err);
            if (copyFallback(password)) {
                showSuccessFeedback();
            } else {
                // 如果回退也失败了，才弹窗
                showFailFeedback();
            }
        }
    } else {
        // 如果 API 根本不存在 (例如在非常旧的浏览器或非安全 http 上)
        console.warn('API 不可用, 直接使用回退方案');
        if (copyFallback(password)) {
            showSuccessFeedback();
        } else {
            showFailFeedback();
        }
    }
}


// --- 6. 长度验证函数 ---
function validateLengthInput() {
    const min = +lengthEl.min;
    const max = +lengthEl.max;
    let value = +lengthEl.value; 

    if (value > max) {
        lengthEl.value = max;
    } else if (value < min || isNaN(value) || lengthEl.value === '') {
        lengthEl.value = min;
    }
}

// --- 7. 添加事件监听器 ---
generateBtn.addEventListener('click', () => {
    const newPassword = generatePassword();
    if (newPassword) {
        passwordDisplay.value = newPassword;
    }
});

copyBtn.addEventListener('click', copyToClipboard);

lengthEl.addEventListener('input', () => {
    const max = +lengthEl.max;
    if (+lengthEl.value > max) {
        lengthEl.value = max;
    }
});

lengthEl.addEventListener('change', () => {
    const min = +lengthEl.min;
    const max = +lengthEl.max;
    let value = +lengthEl.value;

    if (value < min || isNaN(value) || lengthEl.value === '') {
        lengthEl.value = min;
    } else if (value > max) {
        lengthEl.value = max;
    }
});