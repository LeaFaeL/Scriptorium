/* ============================================
   CONVERTER - TEXT TO JSON
   ============================================ */

// Converte Markdown para HTML para preview
function markdownToHtml(markdown) {
    let html = markdown;

    // Títulos
    html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');

    // Negrito
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

    // Itálico
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.+?)_/g, '<em>$1</em>');

    // Links
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');

    // Quebras de linha
    html = html.replace(/\r?\n/g, "\n");

    return html;
}

// Calcula tempo de leitura (aproximadamente 200 palavras por minuto)
function calculateReadTime(text) {
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min`;
}


// Gera o JSON da história
function generateJSON() {
    const content = document.getElementById('content').value.trim();

    // Validação
    if (!content) {
        alert('Por favor, preencha todos os campos obrigatórios!');
        return;
    }

    // Calcula tempo de leitura
    const readTime = calculateReadTime(content);

    // Cria objeto da história
    const story = {
        readTime: readTime,
        content: content
    };

    // Atualiza preview
    updatePreview(content);

    // Exibe JSON
    const jsonString = JSON.stringify(story, null, 2);
    const jsonOutput = document.getElementById('jsonOutput');
    jsonOutput.innerHTML = `<code>${escapeHtml(jsonString)}</code>`;

}

// Atualiza o preview do conteúdo
function updatePreview(markdown) {
    const previewContent = document.getElementById('previewContent');
    const html = markdownToHtml(markdown);
    previewContent.innerHTML = html;
}

// Escapa caracteres HTML para exibição
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Copia JSON para a área de transferência
function copyToClipboard() {
    const jsonOutput = document.getElementById('jsonOutput');
    const jsonText = jsonOutput.innerText;

    if (jsonText.includes('O JSON aparecerá aqui')) {
        alert('Gere o JSON primeiro!');
        return;
    }

    navigator.clipboard.writeText(jsonText).then(() => {
        const successMessage = document.getElementById('successMessage');
        successMessage.classList.add('show');
        setTimeout(() => {
            successMessage.classList.remove('show');
        }, 2000);
    }).catch(err => {
        console.error('Erro ao copiar:', err);
        alert('Erro ao copiar para a área de transferência');
    });
}

// Limpa o formulário
function clearForm() {
    document.getElementById('storyId').value = '';
    document.getElementById('title').value = '';
    document.getElementById('category').value = 'historia';
    document.getElementById('author').value = '';
    document.getElementById('date').value = '';
    document.getElementById('description').value = '';
    document.getElementById('cover').value = '';
    document.getElementById('music').value = '';
    document.getElementById('musicTitle').value = '';
    document.getElementById('content').value = '';
    document.getElementById('previewContent').innerHTML = '<p style="color: var(--secondary-color); text-align: center;">O preview aparecerá aqui...</p>';
    document.getElementById('jsonOutput').innerHTML = '<p style="color: var(--secondary-color); text-align: center;">O JSON aparecerá aqui...</p>';
}


// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Atualiza preview em tempo real
    const contentInput = document.getElementById('content');
    if (contentInput) {
        contentInput.addEventListener('input', (e) => {
            if (e.target.value.trim()) {
                updatePreview(e.target.value);
            }
        });
    }

    // Monitora mudanças no campo de música
    const musicInput = document.getElementById('music');
    if (musicInput) {
        musicInput.addEventListener('input', updateMusicStatus);
    }

    // Define data de hoje como padrão
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
    }

    // Enter para gerar JSON
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            generateJSON();
        }
    });
});

// Função auxiliar para contar palavras
function countWords(text) {
    return text.trim().split(/\s+/).length;
}

// Função para validar ID (apenas letras, números e hífens)
function validateStoryId(id) {
    const regex = /^[a-z0-9-]+$/;
    return regex.test(id);
}
