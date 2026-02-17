/* ============================================
   READER PAGE - DYNAMIC STORY LOADING
   ============================================ */

let allStories = [];
let currentStoryIndex = 0;

// Simple Markdown to HTML converter
function markdownToHtml(markdown) {
    let html = markdown;

    // Headers
    html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');

    // Bold
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Italic
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

    // Horizontal rule
    html = html.replace(/^---$/gm, '<hr>');

    // Blockquote
    html = html.replace(/^> (.*?)$/gm, '<blockquote>$1</blockquote>');

    // Links
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank">$1</a>');

    // Line breaks
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';

    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');

    return html;
}

// Load stories from JSON
async function loadStories() {
    try {
        const response = await fetch('./stories-data.json');
        const data = await response.json();
        allStories = data.stories;
        console.log('Stories loaded:', allStories.length);
        
        // Render sidebar
        renderSidebar();
        
        // Load first story or from URL parameter
        const urlParams = new URLSearchParams(window.location.search);
        const storyId = urlParams.get('id');
        
        if (storyId) {
            const index = allStories.findIndex(s => s.id === storyId);
            if (index !== -1) {
                currentStoryIndex = index;
            }
        }
        
        loadStory(currentStoryIndex);
    } catch (error) {
        console.error('Error loading stories:', error);
        document.getElementById('storyContent').innerHTML = '<p style="color: red;">Erro ao carregar histórias.</p>';
    }
}

// Render sidebar with story list
function renderSidebar() {
    const storiesList = document.getElementById('storiesList');
    storiesList.innerHTML = '';

    allStories.forEach((story, index) => {
        const storyItem = document.createElement('div');
        storyItem.className = 'story-item';
        if (index === currentStoryIndex) {
            storyItem.classList.add('active');
        }

        storyItem.innerHTML = `
            <div class="story-item-title">${story.title}</div>
            <div class="story-item-category">${story.categoryLabel}</div>
        `;

        storyItem.addEventListener('click', () => {
            currentStoryIndex = index;
            loadStory(index);
            updateSidebar();
        });

        storiesList.appendChild(storyItem);
    });
}

// Update sidebar active state
function updateSidebar() {
    document.querySelectorAll('.story-item').forEach((item, index) => {
        item.classList.toggle('active', index === currentStoryIndex);
    });
}

// Load and display a story
function loadStory(index) {
    if (index < 0 || index >= allStories.length) {
        return;
    }

    currentStoryIndex = index;
    const story = allStories[index];

    // Update title and metadata
    document.getElementById('storyTitle').textContent = story.title;
    document.getElementById('storyCategory').textContent = story.categoryLabel;
    document.getElementById('storyAuthor').textContent = `Por ${story.author}`;
    document.getElementById('storyDate').textContent = new Date(story.date).toLocaleDateString('pt-BR');
    document.getElementById('storyReadTime').textContent = story.readTime;

    // Convert markdown to HTML and display
    const htmlContent = markdownToHtml(story.content);
    document.getElementById('storyContent').innerHTML = htmlContent;

    // Update navigation buttons
    document.getElementById('prevStory').disabled = index === 0;
    document.getElementById('nextStory').disabled = index === allStories.length - 1;

    // Update sidebar
    updateSidebar();

    // Update URL
    window.history.replaceState({}, '', `?id=${story.id}`);

    // Scroll to top
    window.scrollTo(0, 0);

    // Populate editor with current story
    populateEditor(story);
}

// Populate editor with current story data
function populateEditor(story) {
    document.getElementById('editTitle').value = story.title;
    document.getElementById('editAuthor').value = story.author;
    document.getElementById('editCategory').value = story.category;
    document.getElementById('editContent').value = story.content;
}

// Save edited story
function saveStory() {
    const title = document.getElementById('editTitle').value.trim();
    const author = document.getElementById('editAuthor').value.trim();
    const category = document.getElementById('editCategory').value;
    const content = document.getElementById('editContent').value.trim();

    if (!title || !author || !content) {
        alert('Por favor, preencha todos os campos.');
        return;
    }

    const story = allStories[currentStoryIndex];
    
    // Update story object
    story.title = title;
    story.author = author;
    story.category = category;
    story.content = content;

    // Update category label
    const categoryLabels = {
        'historia': 'História Fictícia',
        'cientifico': 'Artigo Científico',
        'pessoal': 'Publicación Pessoal'
    };
    story.categoryLabel = categoryLabels[category];

    // Save to localStorage
    localStorage.setItem('scriptorium_stories', JSON.stringify(allStories));

    // Reload the story
    loadStory(currentStoryIndex);
    renderSidebar();

    // Close editor
    closeEditor();

    // Show success message
    alert('História salva com sucesso!');
}

// Toggle editor panel
function toggleEditor() {
    const editorPanel = document.getElementById('editorPanel');
    editorPanel.classList.toggle('open');
}

// Close editor
function closeEditor() {
    const editorPanel = document.getElementById('editorPanel');
    editorPanel.classList.remove('open');
}

// Toggle sidebar
function toggleSidebar() {
    const sidebar = document.querySelector('.reader-sidebar');
    sidebar.classList.toggle('open');
}

// Close sidebar
function closeSidebar() {
    const sidebar = document.querySelector('.reader-sidebar');
    sidebar.classList.remove('open');
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    loadStories();

    // Navigation buttons
    document.getElementById('prevStory').addEventListener('click', () => {
        if (currentStoryIndex > 0) {
            loadStory(currentStoryIndex - 1);
        }
    });

    document.getElementById('nextStory').addEventListener('click', () => {
        if (currentStoryIndex < allStories.length - 1) {
            loadStory(currentStoryIndex + 1);
        }
    });

    // Editor buttons
    document.getElementById('fabEdit').addEventListener('click', toggleEditor);
    document.getElementById('editorClose').addEventListener('click', closeEditor);
    document.getElementById('btnSave').addEventListener('click', saveStory);
    document.getElementById('btnCancel').addEventListener('click', closeEditor);

    // Sidebar toggle
    document.getElementById('menuToggle').addEventListener('click', toggleSidebar);
    document.getElementById('sidebarClose').addEventListener('click', closeSidebar);

    // Close sidebar when clicking on a story
    document.addEventListener('click', (e) => {
        if (e.target.closest('.story-item')) {
            closeSidebar();
        }
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeEditor();
            closeSidebar();
        }
        // Alt + E to toggle editor
        if (e.altKey && e.key === 'e') {
            e.preventDefault();
            toggleEditor();
        }
        // Arrow keys for navigation
        if (e.key === 'ArrowLeft' && currentStoryIndex > 0) {
            loadStory(currentStoryIndex - 1);
        }
        if (e.key === 'ArrowRight' && currentStoryIndex < allStories.length - 1) {
            loadStory(currentStoryIndex + 1);
        }
    });

    // Close panels when clicking outside
    document.addEventListener('click', (e) => {
        const sidebar = document.querySelector('.reader-sidebar');
        const menuToggle = document.getElementById('menuToggle');
        const editorPanel = document.getElementById('editorPanel');
        const fabEdit = document.getElementById('fabEdit');

        if (!e.target.closest('.reader-sidebar') && 
            !e.target.closest('.menu-toggle') &&
            sidebar.classList.contains('open')) {
            closeSidebar();
        }

        if (!e.target.closest('.editor-panel') && 
            !e.target.closest('.fab-edit') &&
            editorPanel.classList.contains('open')) {
            closeEditor();
        }
    });
});
