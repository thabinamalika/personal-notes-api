class NotesApp extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.notes = [];
    }

    async connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('note-form').addEventListener('add-note', (event) => {
            this.addNote(event.detail.title, event.detail.body);
        });
        await this.fetchNotes();
    }

    async fetchNotes() {
        this.toggleLoading(true);
        try {
            const response = await fetch('https://notes-api.dicoding.dev/v2/notes');
            const data = await response.json();
            this.notes = data.data || [];
            this.renderNotes();
        } catch (error) {
            alert('Error fetching notes!');
            console.error('Error fetching notes:', error);
        } finally {
            this.toggleLoading(false);
        }
    }

    async addNote(title, body) {
        if (!title.trim() || !body.trim()) {
            alert("Title and body cannot be empty!");
            return;
        }
        this.toggleLoading(true);
        try {
            await fetch('https://notes-api.dicoding.dev/v2/notes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, body }),
            });
            await this.fetchNotes();
        } catch (error) {
            alert('Error adding note!');
            console.error('Error adding note:', error);
        } finally {
            this.toggleLoading(false);
        }
    }

    async deleteNote(id) {
        this.toggleLoading(true);
        try {
            console.log("Deleting note with ID:", id); // Debugging output
            await fetch(`https://notes-api.dicoding.dev/v2/notes/${id}`, {
                method: 'DELETE',
            });
            await this.fetchNotes();
        } catch (error) {
            alert('Error deleting note!');
            console.error('Error deleting note:', error);
        } finally {
            this.toggleLoading(false);
        }
    }

    toggleLoading(show) {
        const loadingElement = this.shadowRoot.querySelector('#loading-indicator');
        if (loadingElement) {
            loadingElement.style.display = show ? 'block' : 'none';
        }
    }

    renderNotes() {
        const notesContainer = this.shadowRoot.querySelector('#notes-container');
        if (!notesContainer) return;

        notesContainer.innerHTML = '';

        if (this.notes.length === 0) {
            notesContainer.innerHTML = '<p style="color: white; text-align: center;">No notes available.</p>';
            return;
        }

        this.notes.forEach(note => {
            const noteElement = document.createElement('note-item');
            noteElement.setAttribute('title', note.title);
            noteElement.setAttribute('body', note.body);
            noteElement.setAttribute('data-id', note.id);
            noteElement.addEventListener('delete-note', (event) => {
                this.deleteNote(event.detail.id);
            });
            notesContainer.appendChild(noteElement);
        });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
.container {
    font-family: Arial, sans-serif;
    max-width: 600px;
    margin: 20px auto;
    padding: 20px;
    background: #2c3930;
    border-radius: 8px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    text-align: center;
}
h1 {
    color: white;
    font-family: "Times New Roman", Times, serif;
}
note-form {
    display: block;
    margin-bottom: 20px;
}
#notes-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 15px;
    margin-top: 20px;
}
#loading-indicator {
    color: white;
    display: none;
}
</style>
<div class="container">
<h1>Thabina's Notes</h1>
<note-form></note-form>
<p id="loading-indicator">Loading...</p>
<div id="notes-container"></div>
</div>
`;
    }
}

customElements.define('notes-app', NotesApp);

class NoteItem extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('.delete-button').addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('delete-note', {
                detail: { id: this.getAttribute('data-id') },
                bubbles: true,
                composed: true
            }));
        });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                .note-item {
                    background: white;
                    padding: 15px;
                    border-radius: 5px;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                    text-align: left;
                }
                .delete-button {
                    background: red;
                    color: white;
                    border: none;
                    padding: 5px 10px;
                    border-radius: 5px;
                    cursor: pointer;
                }
                .delete-button:hover {
                    background: darkred;
                }
            </style>
            <div class="note-item">
                <h3>${this.getAttribute('title')}</h3>
                <p>${this.getAttribute('body')}</p>
                <button class="delete-button">Delete</button>
            </div>
        `;
    }
}

customElements.define('note-item', NoteItem);

class NoteForm extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.shadowRoot.querySelector('form').addEventListener('submit', (event) => {
            event.preventDefault();
            const title = this.shadowRoot.querySelector('#note-title').value;
            const body = this.shadowRoot.querySelector('#note-body').value;
            this.dispatchEvent(new CustomEvent('add-note', {
                detail: { title, body },
                bubbles: true,
                composed: true
            }));
            this.shadowRoot.querySelector('form').reset();
        });
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                form {
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                    margin-bottom: 20px;
                }
                input, textarea, button {
                    padding: 10px;
                    border-radius: 5px;
                    border: none;
                }
                button {
                    background: #a27b5c;
                    color: black;
                    cursor: pointer;
                }
                button:hover {
                    background: #8c5f41;
                }
            </style>
            <form>
                <input type="text" id="note-title" placeholder="Title" required>
                <textarea id="note-body" placeholder="Write your note here..." required></textarea>
                <button type="submit">Add Note</button>
            </form>
        `;
    }
}

customElements.define('note-form', NoteForm);
