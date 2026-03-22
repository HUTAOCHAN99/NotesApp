
const API_URL = 'http://localhost:3000/api';

let currentDeleteId = null;
let currentColor = '#fff9c4';
let currentIcon = 'fas fa-star';

document.addEventListener('DOMContentLoaded', () => {
    loadNotes();
    setupEventListeners();
    initializeTemplates();
    updateTotalNotes();
});

function initializeTemplates() {
    const templateTrigger = document.getElementById('templateTrigger');
    const templatePanel = document.getElementById('templatePanel');
    
    templateTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        templatePanel.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        if (!templateTrigger.contains(e.target) && !templatePanel.contains(e.target)) {
            templatePanel.classList.remove('show');
        }
    });

    document.querySelectorAll('.template-item').forEach(item => {
        item.addEventListener('click', () => {
            const color = item.dataset.color;
            const icon = item.dataset.icon;
            currentColor = color;
            currentIcon = icon;
            
            openNoteModal('create');
            templatePanel.classList.remove('show');
            
            setTimeout(() => {
                document.querySelectorAll('.color-option').forEach(opt => {
                    if (opt.dataset.color === color) {
                        opt.classList.add('selected');
                    }
                });
            }, 100);
        });
    });
}

function setupEventListeners() {

    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(searchNotes, 300));
    
    document.querySelectorAll('.color-option').forEach(option => {
        option.addEventListener('click', () => {
            document.querySelectorAll('.color-option').forEach(opt => {
                opt.classList.remove('selected');
            });
            option.classList.add('selected');
            document.getElementById('noteColor').value = option.dataset.color;
            document.getElementById('noteIcon').value = option.dataset.icon;
        });
    });

    const form = document.getElementById('noteForm');
    form.addEventListener('submit', handleFormSubmit);
}

// Load all notes
async function loadNotes() {
    const notesBoard = document.getElementById('notesBoard');
    notesBoard.innerHTML = '<div class="loading"><i class="fas fa-spinner"></i> Loading...</div>';

    try {
        const response = await fetch(`${API_URL}/notes`);
        const result = await response.json();

        if (result.success) {
            displayNotes(result.data);
            updateTotalNotes(result.data.length);
        } else {
            showEmptyBoard('Gagal memuat catatan');
        }
    } catch (error) {
        console.error('Error:', error);
        showEmptyBoard('Error memuat data. Pastikan server berjalan.');
    }
}

// Display notes in board
function displayNotes(notes) {
    const notesBoard = document.getElementById('notesBoard');
    
    if (!notes || notes.length === 0) {
        showEmptyBoard('Belum ada catatan. Klik tombol + untuk membuat catatan baru!');
        return;
    }

    notesBoard.innerHTML = notes.map(note => createNoteCard(note)).join('');
    document.getElementById('allNotesCount').textContent = notes.length;
}

// Create note card HTML
function createNoteCard(note) {
    const date = new Date(note.tanggal_dibuat).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    const noteColor = note.warna || '#fff9c4';
    const noteIcon = note.icon || 'fas fa-sticky-note';

    return `
        <div class="note-card" data-id="${note.id}" style="border-left-color: ${noteColor}; background: ${noteColor}20;">
            <div class="note-icon">
                <i class="${noteIcon}" style="color: ${noteColor}"></i>
            </div>
            <h3>${escapeHtml(note.judul)}</h3>
            <p>${escapeHtml(note.isi)}</p>
            <div class="note-footer">
                <span class="note-date">
                    <i class="far fa-clock"></i> ${date}
                </span>
                <div class="note-actions">
                    <button onclick="editNote(${note.id})" class="btn-icon-edit" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="showDeleteModal(${note.id})" class="btn-icon-delete" title="Hapus">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Search notes
function searchNotes(e) {
    const searchTerm = e.target.value.toLowerCase();
    const noteCards = document.querySelectorAll('.note-card');
    
    noteCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const content = card.querySelector('p').textContent.toLowerCase();
        
        if (title.includes(searchTerm) || content.includes(searchTerm)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Open note modal
function openNoteModal(mode, noteData = null) {
    const modal = document.getElementById('noteModal');
    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('submitBtn');
    const form = document.getElementById('noteForm');
    
    if (mode === 'edit' && noteData) {
        modalTitle.innerHTML = '<i class="fas fa-edit"></i> Edit Catatan';
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update';
        document.getElementById('noteId').value = noteData.id;
        document.getElementById('judul').value = noteData.judul;
        document.getElementById('isi').value = noteData.isi;
        
        const noteColor = noteData.warna || '#fff9c4';
        const noteIcon = noteData.icon || 'fas fa-star';
        document.getElementById('noteColor').value = noteColor;
        document.getElementById('noteIcon').value = noteIcon;
        
        document.querySelectorAll('.color-option').forEach(opt => {
            if (opt.dataset.color === noteColor) {
                opt.classList.add('selected');
            }
        });
    } else {
        modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Tambah Catatan Baru';
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Simpan';
        form.reset();
        document.getElementById('noteId').value = '';
        document.getElementById('noteColor').value = currentColor;
        document.getElementById('noteIcon').value = currentIcon;
        
        document.querySelectorAll('.color-option').forEach(opt => {
            if (opt.dataset.color === currentColor) {
                opt.classList.add('selected');
            }
        });
    }
    
    modal.classList.add('show');
}

// Close note modal
function closeNoteModal() {
    const modal = document.getElementById('noteModal');
    modal.classList.remove('show');
    
    // Reset form
    document.getElementById('noteForm').reset();
    document.getElementById('noteId').value = '';
    
    // Remove color selections
    document.querySelectorAll('.color-option').forEach(opt => {
        opt.classList.remove('selected');
    });
}

// Handle form submit
async function handleFormSubmit(event) {
    event.preventDefault();

    const noteId = document.getElementById('noteId').value;
    const judul = document.getElementById('judul').value;
    const isi = document.getElementById('isi').value;
    const warna = document.getElementById('noteColor').value;
    const icon = document.getElementById('noteIcon').value;

    if (!judul || !isi) {
        alert('Judul dan isi harus diisi!');
        return;
    }

    const noteData = { judul, isi, warna, icon };

    try {
        let response;
        if (noteId) {
            response = await fetch(`${API_URL}/notes/${noteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData)
            });
        } else {
            response = await fetch(`${API_URL}/notes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(noteData)
            });
        }

        const result = await response.json();

        if (result.success) {
            alert(noteId ? 'Catatan berhasil diupdate!' : 'Catatan berhasil ditambahkan!');
            closeNoteModal();
            loadNotes();
        } else {
            alert('Gagal menyimpan catatan: ' + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Terjadi kesalahan. Pastikan server berjalan.');
    }
}

// Edit note
async function editNote(id) {
    try {
        const response = await fetch(`${API_URL}/notes/${id}`);
        const result = await response.json();

        if (result.success) {
            openNoteModal('edit', result.data);
        } else {
            alert('Gagal memuat catatan');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Terjadi kesalahan');
    }
}

// Show delete modal
function showDeleteModal(id) {
    currentDeleteId = id;
    const modal = document.getElementById('deleteModal');
    modal.classList.add('show');
}

// Close delete modal
function closeDeleteModal() {
    currentDeleteId = null;
    const modal = document.getElementById('deleteModal');
    modal.classList.remove('show');
}

// Confirm delete
async function confirmDelete() {
    if (!currentDeleteId) return;

    try {
        const response = await fetch(`${API_URL}/notes/${currentDeleteId}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            alert('Catatan berhasil dihapus!');
            loadNotes();
        } else {
            alert('Gagal menghapus catatan');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Terjadi kesalahan');
    } finally {
        closeDeleteModal();
    }
}

// Update total notes
function updateTotalNotes(count) {
    document.getElementById('totalNotes').textContent = count || 0;
}

// Show empty board
function showEmptyBoard(message) {
    const notesBoard = document.getElementById('notesBoard');
    notesBoard.innerHTML = `
        <div class="empty-board">
            <i class="fas fa-sticky-note"></i>
            <p>${message}</p>
        </div>
    `;
    document.getElementById('allNotesCount').textContent = '0';
    document.getElementById('totalNotes').textContent = '0';
}

// Utility: Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Utility: Debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Close modals when clicking outside
window.onclick = function(event) {
    const noteModal = document.getElementById('noteModal');
    const deleteModal = document.getElementById('deleteModal');
    
    if (event.target === noteModal) {
        closeNoteModal();
    }
    if (event.target === deleteModal) {
        closeDeleteModal();
    }
};