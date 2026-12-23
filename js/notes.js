/* ========================================
   DevRoadmaps — Notes & Journal System
   Personal learning notes per roadmap
   ======================================== */

const NOTES_KEY = 'devroadmaps-notes';

function getNotes(roadmapSlug) {
    if (!isValidRoadmapSlug(roadmapSlug)) return [];
    const all = readStoredJSON(NOTES_KEY, {});
    const notes = all && typeof all === 'object' && !Array.isArray(all) ? all[roadmapSlug] : [];
    return Array.isArray(notes) ? notes.filter(note => note && typeof note === 'object' && Number.isSafeInteger(note.id)) : [];
}

function saveNote(roadmapSlug, title, content, nodeId) {
    if (!isValidRoadmapSlug(roadmapSlug)) return null;
    const all = readStoredJSON(NOTES_KEY, {});
    if (!Array.isArray(all[roadmapSlug])) all[roadmapSlug] = [];

    all[roadmapSlug].push({
        id: Date.now(),
        title,
        content,
        nodeId: nodeId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    });

    localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    return all[roadmapSlug][all[roadmapSlug].length - 1];
}

function updateNote(roadmapSlug, noteId, title, content) {
    if (!isValidRoadmapSlug(roadmapSlug)) return;
    const all = readStoredJSON(NOTES_KEY, {});
    if (!Array.isArray(all[roadmapSlug])) return;

    const note = all[roadmapSlug].find(n => n.id === noteId);
    if (note) {
        note.title = title;
        note.content = content;
        note.updatedAt = new Date().toISOString();
        localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    }
}

function deleteNote(roadmapSlug, noteId) {
    if (!isValidRoadmapSlug(roadmapSlug)) return;
    const all = readStoredJSON(NOTES_KEY, {});
    if (!Array.isArray(all[roadmapSlug])) return;

    all[roadmapSlug] = all[roadmapSlug].filter(n => n.id !== noteId);
    localStorage.setItem(NOTES_KEY, JSON.stringify(all));
}

function getAllNotes() {
    const notes = readStoredJSON(NOTES_KEY, {});
    return notes && typeof notes === 'object' && !Array.isArray(notes) ? notes : {};
}

function getNotesCount(roadmapSlug) {
    return getNotes(roadmapSlug).length;
}

function renderNotesPanel(roadmapSlug, containerId) {
    if (!isValidRoadmapSlug(roadmapSlug)) return;
    const container = document.getElementById(containerId);
    if (!container) return;

    const notes = getNotes(roadmapSlug);

    let html = `
        <div class="notes-header">
            <h4>📝 My Notes (${notes.length})</h4>
            <button class="btn btn-sm btn-primary" onclick="showNewNoteForm('${roadmapSlug}')">+ Add</button>
        </div>
        <div id="new-note-form" style="display:none" class="note-form">
            <input type="text" id="note-title" placeholder="Note title..." maxlength="100">
            <textarea id="note-content" placeholder="Write your notes here..." rows="4"></textarea>
            <div class="note-form-actions">
                <button class="btn btn-sm btn-primary" onclick="submitNote('${roadmapSlug}')">Save</button>
                <button class="btn btn-sm" onclick="hideNoteForm()">Cancel</button>
            </div>
        </div>
        <div class="notes-list">
            ${notes.length === 0 ? '<div class="notes-empty"><div class="notes-empty-icon">📝</div><h4>No notes yet</h4><p>Start taking notes for this roadmap!</p></div>' : ''}
    `;

    notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).forEach(note => {
        const noteId = Number.isSafeInteger(note.id) ? note.id : 0;
        const parsedDate = new Date(note.updatedAt);
        const date = Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toLocaleDateString();
        html += `
            <div class="note-card" data-note-id="${noteId}">
                <div class="note-card-header">
                    <strong>${escapeHTML(note.title)}</strong>
                    <span class="note-date">${escapeHTML(date)}</span>
                </div>
                <p class="note-card-content">${escapeHTML(note.content)}</p>
                <div class="note-card-actions">
                    <button class="btn btn-sm" onclick="editNote('${roadmapSlug}', ${noteId})">✏️ Edit</button>
                    <button class="btn btn-sm" onclick="confirmDeleteNote('${roadmapSlug}', ${noteId})">🗑️ Delete</button>
                </div>
            </div>
        `;
    });

    html += '</div>';
    container.innerHTML = html;
}

function showNewNoteForm(roadmapSlug) {
    const form = document.getElementById('new-note-form');
    if (form) form.style.display = 'block';
}

function hideNoteForm() {
    const form = document.getElementById('new-note-form');
    if (form) form.style.display = 'none';
}

function submitNote(roadmapSlug) {
    const title = document.getElementById('note-title').value.trim();
    const content = document.getElementById('note-content').value.trim();

    if (!title || !content) {
        alert('Please fill in both title and content');
        return;
    }

    saveNote(roadmapSlug, title, content);
    hideNoteForm();
    renderNotesPanel(roadmapSlug, 'notes-panel');
}

function editNote(roadmapSlug, noteId) {
    const notes = getNotes(roadmapSlug);
    const note = notes.find(n => n.id === noteId);
    if (!note) return;

    const newTitle = prompt('Edit title:', note.title);
    if (newTitle === null) return;

    const newContent = prompt('Edit content:', note.content);
    if (newContent === null) return;

    updateNote(roadmapSlug, noteId, newTitle, newContent);
    renderNotesPanel(roadmapSlug, 'notes-panel');
}

function confirmDeleteNote(roadmapSlug, noteId) {
    if (confirm('Delete this note?')) {
        deleteNote(roadmapSlug, noteId);
        renderNotesPanel(roadmapSlug, 'notes-panel');
    }
}
