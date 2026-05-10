// 极简日记 - 核心逻辑
// 使用 localStorage 存储数据

const STORAGE_KEY = 'minimal_diary_entries';

// 获取所有日记
function getEntries() {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

// 保存所有日记
function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

// 生成唯一ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// 格式化日期
function formatDate(timestamp) {
    const date = new Date(timestamp);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// 解析标签
function parseTags(tagString) {
    return tagString.split(/\s+/).filter(tag => tag.length > 0);
}

// 添加日记
function addEntry(content, emotion, tags) {
    const entries = getEntries();
    const newEntry = {
        id: generateId(),
        content: content.trim(),
        emotion: emotion.trim(),
        tags: parseTags(tags),
        createdAt: Date.now()
    };
    entries.unshift(newEntry); // 最新的在前面
    saveEntries(entries);
    return newEntry;
}

// 删除日记
function deleteEntry(id) {
    const entries = getEntries().filter(e => e.id !== id);
    saveEntries(entries);
}

// 搜索日记
function searchEntries(keyword) {
    if (!keyword.trim()) return getEntries();
    const lowerKeyword = keyword.toLowerCase();
    return getEntries().filter(entry => {
        return entry.content.toLowerCase().includes(lowerKeyword) ||
               entry.emotion.toLowerCase().includes(lowerKeyword) ||
               entry.tags.some(tag => tag.toLowerCase().includes(lowerKeyword));
    });
}

// 导出数据（高级功能预览）
function exportData() {
    const entries = getEntries();
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diary_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// ========== UI 交互 ==========

let selectedEmotion = '';

// 渲染日记列表
function renderEntries(entries) {
    const container = document.getElementById('entries-list');
    
    if (entries.length === 0) {
        container.innerHTML = '<div class="empty-state">还没有日记，写第一篇吧 ✍️</div>';
        return;
    }
    
    container.innerHTML = entries.map(entry => `
        <div class="entry-item" data-id="${entry.id}">
            <div class="entry-header">
                <span class="entry-date">${formatDate(entry.createdAt)}</span>
                ${entry.emotion ? `<span class="entry-emotion">${escapeHtml(entry.emotion)}</span>` : ''}
            </div>
            ${entry.tags.length > 0 ? `
                <div class="entry-tags">
                    ${entry.tags.map(tag => `<span class="entry-tag">${escapeHtml(tag)}</span>`).join('')}
                </div>
            ` : ''}
            <div class="entry-content">${escapeHtml(entry.content)}</div>
            <div class="entry-actions">
                <button onclick="handleDelete('${entry.id}')">删除</button>
            </div>
        </div>
    `).join('');
}

// HTML转义，防止XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 处理删除
function handleDelete(id) {
    if (confirm('确定要删除这篇日记吗？')) {
        deleteEntry(id);
        refreshEntries();
    }
}

// 刷新列表
function refreshEntries() {
    const keyword = document.getElementById('search-input').value;
    renderEntries(searchEntries(keyword));
}

// 清空输入
function clearInputs() {
    document.getElementById('diary-content').value = '';
    document.getElementById('custom-emotion').value = '';
    document.getElementById('tags-input').value = '';
    selectedEmotion = '';
    document.querySelectorAll('.emotion-btn').forEach(btn => btn.classList.remove('selected'));
}

// 初始化事件监听
document.addEventListener('DOMContentLoaded', () => {
    // 情绪按钮点击
    document.querySelectorAll('.emotion-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedEmotion = btn.dataset.emotion;
            document.getElementById('custom-emotion').value = '';
        });
    });
    
    // 自定义情绪输入时，清除预设选择
    document.getElementById('custom-emotion').addEventListener('input', (e) => {
        if (e.target.value) {
            selectedEmotion = e.target.value;
            document.querySelectorAll('.emotion-btn').forEach(b => b.classList.remove('selected'));
        }
    });
    
    // 保存按钮
    document.getElementById('save-btn').addEventListener('click', () => {
        const content = document.getElementById('diary-content').value.trim();
        const customEmotion = document.getElementById('custom-emotion').value.trim();
        const tags = document.getElementById('tags-input').value;
        
        const emotion = customEmotion || selectedEmotion;
        
        if (!content) {
            alert('写点什么再保存吧');
            return;
        }
        
        addEntry(content, emotion, tags);
        clearInputs();
        refreshEntries();
    });
    
    // 搜索
    document.getElementById('search-input').addEventListener('input', () => {
        refreshEntries();
    });
    
    // 初始渲染
    refreshEntries();
});

// 暴露给全局，供HTML内联事件使用
window.handleDelete = handleDelete;
