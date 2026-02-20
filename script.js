// ===================================
// AUTHENTICATION & SESSION CHECK
// ===================================

// Canonical permissions by role — always fresh, never stale from old sessions
const ROLE_PERMISSIONS = {
    headteacher: {
        viewDashboard: true, viewBooks: true, addBooks: true, editBooks: true,
        deleteBooks: true, viewMembers: true, addMembers: true, editMembers: true,
        deleteMembers: true, borrowBooks: false, returnBooks: false,
        viewReports: true, exportReports: true, viewFinancials: true
    },
    librarian: {
        viewDashboard: true, viewBooks: true, addBooks: true, editBooks: true,
        deleteBooks: true, viewMembers: true, addMembers: true, editMembers: true,
        deleteMembers: true, borrowBooks: true, returnBooks: true,
        viewReports: true, exportReports: true, viewFinancials: false
    },
    dos: {
        viewDashboard: true, viewBooks: true, addBooks: false, editBooks: false,
        deleteBooks: false, viewMembers: true, addMembers: false, editMembers: false,
        deleteMembers: false, borrowBooks: false, returnBooks: false,
        viewReports: true, exportReports: true, viewFinancials: false
    },
    accountant: {
        viewDashboard: true, viewBooks: true, addBooks: false, editBooks: false,
        deleteBooks: false, viewMembers: true, addMembers: false, editMembers: false,
        deleteMembers: false, borrowBooks: false, returnBooks: false,
        viewReports: true, exportReports: true, viewFinancials: true
    }
};

function checkAuthentication() {
    const session = sessionStorage.getItem('libraryUserSession') || 
                   localStorage.getItem('libraryUserSession');
    if (!session) { window.location.href = 'login.html'; return null; }
    const user = JSON.parse(session);
    // Always inject fresh canonical permissions by role (never trust stale session permissions)
    if (user.role && ROLE_PERMISSIONS[user.role]) {
        user.permissions = ROLE_PERMISSIONS[user.role];
    }
    return user;
}

let currentUser = null;

window.addEventListener('DOMContentLoaded', function() {
    currentUser = checkAuthentication();
    if (currentUser) {
        const userNameElement = document.querySelector('.user-info span');
        if (userNameElement) userNameElement.textContent = currentUser.fullName;
        applyPermissions();
    }
});

// ===================================
// ROLE-BASED PERMISSIONS
// ===================================

function applyPermissions() {
    if (!currentUser || !currentUser.permissions) return;
    const p = currentUser.permissions;
    if (!p.viewBooks)   hideNavItem('books');
    if (!p.viewMembers) hideNavItem('members');
    if (!p.borrowBooks && !p.returnBooks) hideNavItem('borrow');
    if (!p.viewReports) hideNavItem('reports');
    if (!p.addBooks)    disableElement('addBookBtn');
    if (!p.addMembers)  disableElement('addMemberBtn');
    // Show Clear Library button to all roles, but disable it for non-headteacher
    const clearBtn = document.getElementById('clearLibraryBtn');
    if (clearBtn) {
        clearBtn.style.display = 'block';
        if (currentUser.role !== 'headteacher') {
            clearBtn.disabled = true;
            clearBtn.title    = 'Only the Headteacher can clear the library';
            clearBtn.style.opacity  = '0.45';
            clearBtn.style.cursor   = 'not-allowed';
            clearBtn.style.filter   = 'grayscale(50%)';
        } else {
            clearBtn.disabled = false;
            clearBtn.title    = 'Clear entire library (Headteacher only)';
            clearBtn.style.opacity  = '1';
            clearBtn.style.cursor   = 'pointer';
            clearBtn.style.filter   = 'none';
        }
    }
    addRoleBadge();
}

function hideNavItem(page) {
    const el = document.querySelector('[data-page="' + page + '"]');
    if (el) el.style.display = 'none';
}

function disableElement(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
}

function addRoleBadge() {
    const userInfo = document.querySelector('.user-info');
    if (userInfo && currentUser) {
        const badge = document.createElement('span');
        badge.className = 'role-badge';
        badge.textContent = currentUser.role.toUpperCase();
        badge.style.cssText = 'background-color:#2563eb;color:white;padding:0.25rem 0.5rem;border-radius:0.25rem;font-size:0.75rem;font-weight:600;margin-left:0.5rem;';
        userInfo.appendChild(badge);
    }
}

function hasPermission(action) {
    if (!currentUser || !currentUser.permissions) return false;
    return currentUser.permissions[action] === true;
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('libraryUserSession');
        localStorage.removeItem('libraryUserSession');
        showToast('Logged out successfully!', 'success');
        setTimeout(() => { window.location.href = 'login.html'; }, 1000);
    }
}

// ===================================
// DATA STORAGE
// ===================================

let libraryData = { books: [], members: [], transactions: [] };

function initializeData() {
    const saved = localStorage.getItem('gsKibengaLibrary');
    if (saved) {
        libraryData = JSON.parse(saved);
    } else {
        libraryData = {
            books: [
                { id: 1, title: "Things Fall Apart",            author: "Chinua Achebe",  category: "Literature",  isbn: "978-0385474542", classLevel: "S4", quantity: 5,  available: 3, shelf: "A-12", dateAdded: "2025-01-10" },
                { id: 2, title: "Advanced Mathematics",         author: "John Smith",     category: "Mathematics", isbn: "978-0521548618", classLevel: "S5", quantity: 8,  available: 6, shelf: "B-05", dateAdded: "2025-01-10" },
                { id: 3, title: "Physics for Senior Secondary", author: "Mary Johnson",   category: "Science",     isbn: "978-0134567890", classLevel: "S3", quantity: 10, available: 8, shelf: "C-03", dateAdded: "2025-02-01" },
                { id: 4, title: "World History",                author: "David Brown",    category: "History",     isbn: "978-0321987654", classLevel: "S6", quantity: 6,  available: 4, shelf: "D-08", dateAdded: "2025-02-01" },
                { id: 5, title: "English Literature",           author: "Sarah Williams", category: "Literature",  isbn: "978-0456789012", classLevel: "S1", quantity: 7,  available: 5, shelf: "A-15", dateAdded: "2025-03-15" }
            ],
            members: [
                { id: 1, name: "Uwase Marie",   class: "S4", idNumber: "20240001001", contact: "+250788123456", borrowedBooks: [] },
                { id: 2, name: "Mugisha Jean",  class: "S5", idNumber: "20240001002", contact: "+250788234567", borrowedBooks: [] },
                { id: 3, name: "Ishimwe Grace", class: "S3", idNumber: "20240001003", contact: "+250788345678", borrowedBooks: [] },
                { id: 4, name: "Niyonzima Eric",class: "S6", idNumber: "20240001004", contact: "+250788456789", borrowedBooks: [] }
            ],
            transactions: []
        };
        saveData();
    }
}

function saveData() {
    localStorage.setItem('gsKibengaLibrary', JSON.stringify(libraryData));
}

// ===================================
// NAVIGATION & PAGE SWITCHING
// ===================================

document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    initializeApp();
    updateDashboard();
});

function initializeApp() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            navLinks.forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            const pageName = this.getAttribute('data-page');
            document.getElementById(pageName).classList.add('active');
            document.getElementById('pageTitle').textContent = this.querySelector('span').textContent;
            loadPageData(pageName);
        });
    });

    document.getElementById('menuToggle').addEventListener('click', function() {
        document.getElementById('sidebar').classList.toggle('active');
    });

    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', function() {
            closeModal(this.getAttribute('data-modal'));
        });
    });

    setupBookManagement();
    setupMemberManagement();
    setupBorrowReturn();
    setupReports();
}

function loadPageData(pageName) {
    switch(pageName) {
        case 'dashboard': updateDashboard();  break;
        case 'books':     loadBooks();        break;
        case 'members':   loadMembers();      break;
        case 'borrow':    loadBorrowReturn(); break;
        case 'reports':   loadReports();      break;
        case 'support':   /* Support page loads statically */ break;
    }
}

// ===================================
// DASHBOARD
// ===================================

function updateDashboard() {
    // Count total copies (sum of all quantities)
    const totalCopies = libraryData.books.reduce((sum, b) => sum + b.quantity, 0);
    
    // Recalculate available for all books
    libraryData.books.forEach(b => {
        const activeBorrows = libraryData.transactions.filter(t => !t.returned && t.bookId === b.id).length;
        b.available = b.quantity - activeBorrows;
    });
    
    // Count borrowed and available copies
    const borrowedCopies = libraryData.books.reduce((sum, b) => sum + (b.quantity - b.available), 0);
    const availableCopies = libraryData.books.reduce((sum, b) => sum + b.available, 0);
    
    const totalMembers  = libraryData.members.length;
    const overdueBooks  = getOverdueTransactions().length;

    document.getElementById('totalBooks').textContent    = totalCopies;
    document.getElementById('borrowedBooks').textContent = borrowedCopies;
    document.getElementById('totalMembers').textContent  = totalMembers;
    document.getElementById('overdueBooks').textContent  = overdueBooks;

    const availPct   = totalCopies > 0 ? Math.round((availableCopies / totalCopies) * 100) : 0;
    document.getElementById('availableProgress').style.width   = availPct + '%';
    document.getElementById('availablePercentage').textContent = availPct + '%';

    const activeMem  = libraryData.members.filter(m => m.borrowedBooks.length > 0).length;
    const activePct  = totalMembers > 0 ? Math.round((activeMem / totalMembers) * 100) : 0;
    document.getElementById('activeProgress').style.width   = activePct + '%';
    document.getElementById('activePercentage').textContent = activePct + '%';

    updateRecentActivity();
}

function updateRecentActivity() {
    const list = document.getElementById('recentActivity');
    const recent = [...libraryData.transactions]
        .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate))
        .slice(0, 5);

    if (recent.length === 0) {
        list.innerHTML = '<div class="activity-item"><i class="fas fa-info-circle"></i><p>No recent activity</p></div>';
        return;
    }
    list.innerHTML = recent.map(t => {
        const m = libraryData.members.find(x => x.id === t.memberId);
        const b = libraryData.books.find(x => x.id === t.bookId);
        const icon   = t.returned ? 'fa-undo' : 'fa-book-open';
        const action = t.returned ? 'returned' : 'borrowed';
        return '<div class="activity-item"><i class="fas ' + icon + '"></i><p><strong>' + (m ? m.name : '?') + '</strong> ' + action + ' <em>' + (b ? b.title : '?') + '</em></p></div>';
    }).join('');
}

// ===================================
// BOOKS MANAGEMENT
// Improvements:
//  - classLevel field added (S1-S6)
//  - ISBN uniqueness enforced
//  - Auto-add copies for same title+classLevel
//  - Category filter wired up
// ===================================

function setupBookManagement() {
    document.getElementById('addBookBtn').addEventListener('click', function() { openBookModal(); });
    document.getElementById('bookForm').addEventListener('submit', function(e) { e.preventDefault(); saveBook(); });
    document.getElementById('searchBooks').addEventListener('input', function(e) { loadBooks(e.target.value); });
    document.getElementById('categoryFilter').addEventListener('change', function() { loadBooks(document.getElementById('searchBooks').value); });

    // Auto-preview ISBN when category, class or quantity changes
    ['bookCategory', 'bookClassLevel', 'bookQuantity'].forEach(function(id) {
        document.getElementById(id).addEventListener('input',  previewIsbn);
        document.getElementById(id).addEventListener('change', previewIsbn);
    });
}

function loadBooks(searchTerm) {
    searchTerm = searchTerm || '';
    const tbody    = document.getElementById('booksTableBody');
    const category = document.getElementById('categoryFilter').value;
    let books      = libraryData.books;

    if (searchTerm) {
        const s = searchTerm.toLowerCase();
        books = books.filter(b =>
            b.title.toLowerCase().includes(s) ||
            b.author.toLowerCase().includes(s) ||
            b.category.toLowerCase().includes(s) ||
            b.isbn.toLowerCase().includes(s)
        );
    }
    if (category) books = books.filter(b => b.category === category);

    if (books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="table-empty"><i class="fas fa-book"></i><p>No books found.</p></td></tr>';
        return;
    }

    // Group books by title + category + classLevel
    const bookGroups = {};
    books.forEach(b => {
        const activeBorrows = libraryData.transactions.filter(t => !t.returned && t.bookId === b.id).length;
        b.available = b.quantity - activeBorrows;
        
        const key = `${b.title}|${b.category}|${b.classLevel}`;
        if (!bookGroups[key]) {
            bookGroups[key] = {
                id: b.id, // Use first book's ID for edit/delete
                title: b.title,
                author: b.author,
                category: b.category,
                classLevel: b.classLevel,
                isbn: b.isbn,
                shelf: b.shelf,
                totalQuantity: 0,
                totalAvailable: 0,
                allBorrowed: true,
                bookIds: []
            };
        }
        bookGroups[key].totalQuantity += b.quantity;
        bookGroups[key].totalAvailable += b.available;
        bookGroups[key].bookIds.push(b.id);
        if (b.available > 0) bookGroups[key].allBorrowed = false;
    });

    // Display grouped books
    tbody.innerHTML = Object.values(bookGroups).map(group => {
        const statusCls = group.allBorrowed ? 'status-danger' : 'status-active';
        const statusTxt = group.totalAvailable + '/' + group.totalQuantity + ' Available';
        const canEdit = !group.allBorrowed; // Can only edit if at least one copy is available
        
        return '<tr>' +
            '<td>' + group.title + '</td>' +
            '<td>' + group.author + '</td>' +
            '<td>' + group.category + '</td>' +
            '<td>' + (group.classLevel || '—') + '</td>' +
            '<td><code style="font-size:0.85rem;">' + group.isbn + '</code></td>' +
            '<td style="text-align:center;"><strong>' + group.totalQuantity + '</strong></td>' +
            '<td><span class="status-badge ' + statusCls + '">' + statusTxt + '</span></td>' +
            '<td>' + group.shelf + '</td>' +
            '<td>' +
            (hasPermission('editBooks')
                ? (canEdit
                    ? '<button class="action-btn edit-btn" onclick="editBook(\'' + group.id + '\')"><i class="fas fa-edit"></i></button> '
                    : '<button class="action-btn" style="background:#f1f5f9;color:#94a3b8;cursor:not-allowed;" title="Cannot edit: all copies are currently borrowed"><i class="fas fa-lock"></i></button> ')
                : '') +
            (hasPermission('deleteBooks')
                ? (canEdit
                    ? '<button class="action-btn delete-btn" onclick="deleteBook(\'' + group.id + '\')"><i class="fas fa-trash"></i></button>'
                    : '<button class="action-btn" style="background:#f1f5f9;color:#94a3b8;cursor:not-allowed;" title="Cannot delete: all copies are currently borrowed"><i class="fas fa-lock"></i></button>')
                : '') +
            '</td></tr>';
    }).join('');
}

function openBookModal(bookId) {
    const modal        = document.getElementById('bookModal');
    const qtyGroup     = document.getElementById('bookQuantityGroup');
    const qtyInput     = document.getElementById('bookQuantity');
    document.getElementById('bookForm').reset();

    if (bookId) {
        // EDIT MODE — hide quantity, it's always 1 per copy
        const book = libraryData.books.find(b => b.id == bookId);
        document.getElementById('bookModalTitle').innerHTML = '<i class="fas fa-edit"></i> Edit Book Copy';
        document.getElementById('bookId').value         = book.id;
        document.getElementById('bookTitle').value      = book.title;
        document.getElementById('bookAuthor').value     = book.author;
        document.getElementById('bookCategory').value   = book.category;
        document.getElementById('bookClassLevel').value = book.classLevel || '';
        document.getElementById('bookISBN').value       = book.isbn;
        document.getElementById('bookShelf').value      = book.shelf;
        // Hide quantity — not needed when editing a single copy
        qtyGroup.style.display = 'none';
        qtyInput.removeAttribute('required');
        qtyInput.value = 1;
    } else {
        // ADD MODE — show quantity field
        document.getElementById('bookModalTitle').innerHTML = '<i class="fas fa-book"></i> Add New Book';
        document.getElementById('bookId').value = '';
        document.getElementById('bookISBN').value = '';
        document.getElementById('bookISBN').placeholder = 'Auto-generated from Category & Class';
        document.getElementById('bookDateAdded').value = new Date().toISOString().split('T')[0];
        qtyGroup.style.display = 'block';
        qtyInput.setAttribute('required', 'required');
        qtyInput.value = 1;
    }
    modal.classList.add('active');
}

// ===================================
// AUTO ISBN GENERATION
// Format: ABB/CLASS/NNN  e.g. PHY/S1/001
// Each title+class combo has its own sequence
// ===================================

function generateIsbnPrefix(category, classLevel) {
    // Use first 3 letters of category, uppercase — e.g. Mathematics→MAT, Biology→BIO
    const abbr = (category || 'GEN').trim().substring(0, 3).toUpperCase();
    const cls  = (classLevel || 'GEN').toUpperCase();
    return abbr + '/' + cls;
}

function getNextIsbnNumber(category, classLevel) {
    const prefix = generateIsbnPrefix(category, classLevel);
    // Find all existing ISBNs with this prefix
    const existing = libraryData.books
        .filter(b => b.isbn && b.isbn.startsWith(prefix + '/'))
        .map(b => {
            const parts = b.isbn.split('/');
            // last part is the number, may be NNN or NNN-extra for individual copies
            const numPart = parts[parts.length - 1];
            return parseInt(numPart) || 0;
        });
    // Also check individual copy ISBNs stored in copyIsbns arrays
    libraryData.books.forEach(b => {
        if (b.copyIsbns) {
            b.copyIsbns.forEach(isbn => {
                if (isbn.startsWith(prefix + '/')) {
                    const parts = isbn.split('/');
                    const n = parseInt(parts[parts.length - 1]) || 0;
                    existing.push(n);
                }
            });
        }
    });
    const max = existing.length > 0 ? Math.max(...existing) : 0;
    return max + 1;
}

function generateCopyIsbns(category, classLevel, quantity) {
    const prefix = generateIsbnPrefix(category, classLevel);
    let startNum = getNextIsbnNumber(category, classLevel);
    const isbns = [];
    for (let i = 0; i < quantity; i++) {
        const num = String(startNum + i).padStart(3, '0');
        isbns.push(prefix + '/' + num);
    }
    return isbns;
}

function previewIsbn() {
    const category   = document.getElementById('bookCategory').value;
    const classLevel = document.getElementById('bookClassLevel').value;
    const qty        = parseInt(document.getElementById('bookQuantity').value) || 1;
    const isbnField  = document.getElementById('bookISBN');
    const bookId     = document.getElementById('bookId').value;

    if (!category || !classLevel) {
        isbnField.value = '';
        isbnField.placeholder = 'Select Category and Class Level first';
        return;
    }

    if (bookId) {
        // Editing existing book — show its current ISBN, don't regenerate
        return;
    }

    const isbns = generateCopyIsbns(category, classLevel, qty);
    if (isbns.length === 1) {
        isbnField.value = isbns[0];
    } else {
        isbnField.value = isbns[0] + ' ... ' + isbns[isbns.length - 1];
    }
}

function saveBook() {
    const id = document.getElementById('bookId').value;
    if (!id && !hasPermission('addBooks'))  { showToast('❌ No permission to add books!', 'error'); return; }
    if (id  && !hasPermission('editBooks')) { showToast('❌ No permission to edit books!', 'error'); return; }

    const data = {
        title:      document.getElementById('bookTitle').value.trim(),
        author:     document.getElementById('bookAuthor').value.trim(),
        category:   document.getElementById('bookCategory').value,
        classLevel: document.getElementById('bookClassLevel').value,
        isbn:       document.getElementById('bookISBN').value.trim(),
        quantity:   parseInt(document.getElementById('bookQuantity').value),
        shelf:      document.getElementById('bookShelf').value.trim(),
        dateAdded:  document.getElementById('bookDateAdded').value || new Date().toISOString().split('T')[0]
    };

    if (id) {
        // EDIT - check ISBN uniqueness (excluding self), also check inside copyIsbns arrays
        const isbnConflict = libraryData.books.find(b => {
            if (b.id == id) return false; // skip self
            if (b.isbn === data.isbn) return true;
            if (b.copyIsbns && b.copyIsbns.includes(data.isbn)) return true;
            return false;
        });
        if (isbnConflict) {
            showToast('❌ ISBN "' + data.isbn + '" is already assigned to "' + isbnConflict.title + '"! Each book must have a unique ISBN.', 'error');
            return;
        }
        const idx = libraryData.books.findIndex(b => b.id == id);
        // Keep available as-is (0=borrowed, 1=available) — only update metadata
        const currentAvailable = libraryData.books[idx].available;
        libraryData.books[idx] = { ...libraryData.books[idx], ...data, quantity: 1, available: currentAvailable };
        showToast('✅ Book updated successfully!', 'success');
    } else {
        // ADD - create one independent record per copy, each with its own ISBN
        const newCopyIsbns = generateCopyIsbns(data.category, data.classLevel, data.quantity);
        const dateAdded    = data.dateAdded || new Date().toISOString().split('T')[0];

        newCopyIsbns.forEach(function(copyIsbn) {
            libraryData.books.push({
                id:        Date.now() + Math.floor(Math.random() * 1000), // unique integer id per copy
                title:     data.title,
                author:    data.author,
                category:  data.category,
                classLevel:data.classLevel,
                isbn:      copyIsbn,
                quantity:  1,
                available: 1,
                shelf:     data.shelf,
                dateAdded: dateAdded
            });
        });

        const first = newCopyIsbns[0];
        const last  = newCopyIsbns[newCopyIsbns.length - 1];
        showToast('✅ ' + data.quantity + ' cop' + (data.quantity > 1 ? 'ies' : 'y') + ' added! ISBNs: ' + first + (data.quantity > 1 ? ' → ' + last : ''), 'success');
    }

    saveData(); loadBooks(); loadBorrowReturn(); updateDashboard(); closeModal('bookModal');
}

function editBook(id) {
    if (!hasPermission('editBooks')) { showToast('❌ You do not have permission to edit books!', 'error'); return; }
    const book = libraryData.books.find(b => b.id == id);
    if (book && book.available === 0 && (currentUser.role === 'headteacher' || currentUser.role === 'librarian')) {
        showToast('❌ Cannot edit this copy — it is currently borrowed and must be returned first.', 'error');
        return;
    }
    openBookModal(id);
}

function deleteBook(id) {
    if (!hasPermission('deleteBooks')) { showToast('❌ No permission to delete books!', 'error'); return; }
    const book = libraryData.books.find(b => b.id == id);
    if (book && book.available === 0 && (currentUser.role === 'headteacher' || currentUser.role === 'librarian')) {
        showToast('❌ Cannot delete! This copy is currently borrowed and must be returned first.', 'error');
        return;
    }
    if (confirm('Delete this book?')) {
        libraryData.books = libraryData.books.filter(b => b.id != id);
        saveData(); loadBooks(); updateDashboard();
        showToast('✅ Book deleted!', 'success');
    }
}

// ===================================
// MEMBERS MANAGEMENT
// Improvements:
//  - Class is dropdown (S1–S6)
//  - Student code: exactly 11 or 12 digits
//  - No duplicate student codes
// ===================================

function setupMemberManagement() {
    document.getElementById('addMemberBtn').addEventListener('click', function() { openMemberModal(); });
    document.getElementById('memberForm').addEventListener('submit', function(e) { e.preventDefault(); saveMember(); });
    document.getElementById('searchMembers').addEventListener('input', function(e) { loadMembers(e.target.value); });
    document.getElementById('classFilter').addEventListener('change', function() { loadMembers(document.getElementById('searchMembers').value); });
}

function loadMembers(searchTerm) {
    searchTerm = searchTerm || '';
    const tbody    = document.getElementById('membersTableBody');
    const classVal = document.getElementById('classFilter').value;
    let members    = libraryData.members;

    if (searchTerm) {
        const s = searchTerm.toLowerCase();
        members = members.filter(m =>
            m.name.toLowerCase().includes(s) ||
            m.idNumber.toLowerCase().includes(s) ||
            m.class.toLowerCase().includes(s) ||
            m.contact.includes(s)
        );
    }
    if (classVal) members = members.filter(m => m.class === classVal);

    if (members.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="table-empty"><i class="fas fa-users"></i><p>No members found.</p></td></tr>';
        return;
    }

    tbody.innerHTML = members.map(m => {
        const hasBooks  = m.borrowedBooks.length > 0;
        const sCls      = hasBooks ? 'status-warning' : 'status-active';
        const sTxt      = hasBooks ? 'Has Books (' + m.borrowedBooks.length + ')' : 'Clear';
        const isRestricted = hasBooks && (currentUser.role === 'headteacher' || currentUser.role === 'librarian');
        const editBtn   = hasPermission('editMembers')
            ? (isRestricted
                ? '<button class="action-btn" style="background:#f1f5f9;color:#94a3b8;cursor:not-allowed;" title="Cannot edit: member has unreturned books"><i class="fas fa-lock"></i></button> '
                : '<button class="action-btn edit-btn" onclick="editMember(' + m.id + ')"><i class="fas fa-edit"></i></button> ')
            : '';
        const deleteBtn = hasPermission('deleteMembers')
            ? (isRestricted
                ? '<button class="action-btn" style="background:#f1f5f9;color:#94a3b8;cursor:not-allowed;" title="Cannot delete: member has unreturned books"><i class="fas fa-lock"></i></button>'
                : '<button class="action-btn delete-btn" onclick="deleteMember(' + m.id + ')"><i class="fas fa-trash"></i></button>')
            : '';
        const historyBtn = '<button class="action-btn history-btn" onclick="viewMemberHistory(' + m.id + ')" title="View borrowing history"><i class="fas fa-history"></i></button> ';
        return '<tr>' +
            '<td>' + m.idNumber + '</td>' +
            '<td>' + m.name    + '</td>' +
            '<td>' + m.class   + '</td>' +
            '<td>' + m.contact + '</td>' +
            '<td>' + m.borrowedBooks.length + '</td>' +
            '<td><span class="status-badge ' + sCls + '">' + sTxt + '</span></td>' +
            '<td>' +
            historyBtn +
            editBtn +
            deleteBtn +
            '</td></tr>';
    }).join('');
}

function openMemberModal(memberId) {
    const modal = document.getElementById('memberModal');
    document.getElementById('memberForm').reset();

    if (memberId) {
        const m = libraryData.members.find(x => x.id === memberId);
        document.getElementById('memberModalTitle').innerHTML = '<i class="fas fa-user-edit"></i> Edit Member';
        document.getElementById('memberId').value      = m.id;
        document.getElementById('memberName').value    = m.name;
        document.getElementById('memberClass').value   = m.class;
        document.getElementById('memberIdNum').value   = m.idNumber;
        document.getElementById('memberContact').value = m.contact;
    } else {
        document.getElementById('memberModalTitle').innerHTML = '<i class="fas fa-user-plus"></i> Add New Member';
        document.getElementById('memberId').value = '';
    }
    modal.classList.add('active');
}

function saveMember() {
    const id = document.getElementById('memberId').value;
    if (!id && !hasPermission('addMembers'))  { showToast('❌ No permission to add members!', 'error'); return; }
    if (id  && !hasPermission('editMembers')) { showToast('❌ No permission to edit members!', 'error'); return; }

    const data = {
        name:     document.getElementById('memberName').value.trim(),
        class:    document.getElementById('memberClass').value,
        idNumber: document.getElementById('memberIdNum').value.trim(),
        contact:  document.getElementById('memberContact').value.trim()
    };

    // VALIDATION: 11 or 12 digits only
    if (!/^\d{11,12}$/.test(data.idNumber)) {
        showToast('❌ Student code must be exactly 11 or 12 digits!', 'error'); return;
    }
    // VALIDATION: No duplicate ID numbers (even when editing)
    const duplicateId = libraryData.members.find(m => m.idNumber === data.idNumber && m.id !== parseInt(id));
    if (duplicateId) {
        showToast('❌ ID "' + data.idNumber + '" is already used by ' + duplicateId.name + '! Each member must have a unique ID.', 'error');
        return;
    }

    if (id) {
        const idx = libraryData.members.findIndex(m => m.id === parseInt(id));
        libraryData.members[idx] = { ...libraryData.members[idx], ...data };
        showToast('✅ Member updated!', 'success');
    } else {
        libraryData.members.push({ id: Date.now(), ...data, borrowedBooks: [] });
        showToast('✅ Member added!', 'success');
    }

    saveData(); loadMembers(); loadBorrowReturn(); updateDashboard(); closeModal('memberModal');
}

function viewMemberHistory(memberId) {
    const m = libraryData.members.find(x => x.id == memberId);
    if (!m) return;

    // Get all transactions for this member, newest first
    const txs = libraryData.transactions
        .filter(t => t.memberId == m.id)
        .sort((a, b) => new Date(b.borrowDate) - new Date(a.borrowDate));

    // Stats
    const total    = txs.length;
    const returned = txs.filter(t => t.returned).length;
    const active   = txs.filter(t => !t.returned).length;
    const overdue  = txs.filter(t => {
        if (t.returned) return false;
        return new Date(t.dueDate) < new Date();
    }).length;

    // Member card
    document.getElementById('historyModalTitle').innerHTML =
        '<i class="fas fa-history"></i> Borrowing History — ' + m.name;
    document.getElementById('historyMemberCard').innerHTML =
        '<div class="history-member-info">' +
        '<div class="history-avatar"><i class="fas fa-user-graduate"></i></div>' +
        '<div>' +
        '<strong>' + m.name + '</strong>' +
        '<span class="history-meta">Class: ' + m.class + ' &nbsp;|&nbsp; ID: ' + m.idNumber + ' &nbsp;|&nbsp; ' + m.contact + '</span>' +
        '</div></div>';

    // Stats row
    document.getElementById('historyStats').innerHTML =
        '<div class="history-stat-card"><i class="fas fa-book" style="color:#2563eb"></i><span class="history-stat-num">' + total + '</span><span>Total Borrowed</span></div>' +
        '<div class="history-stat-card"><i class="fas fa-check-circle" style="color:#10b981"></i><span class="history-stat-num">' + returned + '</span><span>Returned</span></div>' +
        '<div class="history-stat-card"><i class="fas fa-book-open" style="color:#f59e0b"></i><span class="history-stat-num">' + active + '</span><span>Currently Out</span></div>' +
        '<div class="history-stat-card"><i class="fas fa-exclamation-triangle" style="color:#ef4444"></i><span class="history-stat-num">' + overdue + '</span><span>Overdue</span></div>';

    // History table
    const tbody = document.getElementById('historyTableBody');
    if (txs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="table-empty"><i class="fas fa-history"></i><p>No borrowing history yet.</p></td></tr>';
    } else {
        tbody.innerHTML = txs.map((t, i) => {
            const book     = libraryData.books.find(b => b.id == t.bookId);
            const title    = book ? book.title    : '<em style="color:#94a3b8">Book deleted</em>';
            const subject  = book ? book.category : '—';
            const isbn     = book ? book.isbn     : '—';
            const isOverdue = !t.returned && new Date(t.dueDate) < new Date();
            let statusBadge;
            if (t.returned) {
                statusBadge = '<span class="status-badge status-active"><i class="fas fa-check"></i> Returned</span>';
            } else if (isOverdue) {
                const days = Math.ceil((new Date() - new Date(t.dueDate)) / 86400000);
                statusBadge = '<span class="status-badge status-danger"><i class="fas fa-exclamation-triangle"></i> Overdue ' + days + 'd</span>';
            } else {
                statusBadge = '<span class="status-badge status-warning"><i class="fas fa-clock"></i> Out</span>';
            }
            return '<tr>' +
                '<td>' + (i + 1) + '</td>' +
                '<td><strong>' + title + '</strong></td>' +
                '<td>' + subject + '</td>' +
                '<td><code style="font-size:0.8rem;">' + isbn + '</code></td>' +
                '<td>' + formatDate(t.borrowDate) + '</td>' +
                '<td>' + formatDate(t.dueDate)   + '</td>' +
                '<td>' + (t.returnDate ? formatDate(t.returnDate) : '—') + '</td>' +
                '<td>' + statusBadge + '</td>' +
                '</tr>';
        }).join('');
    }

    document.getElementById('historyModal').classList.add('active');
}

function editMember(id) {
    if (!hasPermission('editMembers')) { showToast('❌ You do not have permission to edit members!', 'error'); return; }
    const m = libraryData.members.find(x => x.id === id);
    if (m && m.borrowedBooks.length > 0 && (currentUser.role === 'headteacher' || currentUser.role === 'librarian')) {
        showToast('❌ Cannot edit member who has unreturned books! They must return all books first.', 'error');
        return;
    }
    openMemberModal(id);
}

function deleteMember(id) {
    if (!hasPermission('deleteMembers')) { showToast('❌ No permission!', 'error'); return; }
    const m = libraryData.members.find(x => x.id === id);
    if (m && m.borrowedBooks.length > 0 && (currentUser.role === 'headteacher' || currentUser.role === 'librarian')) {
        showToast('❌ Cannot delete member who has unreturned books! They must return all books first.', 'error');
        return;
    }
    if (confirm('Delete this member?')) {
        libraryData.members = libraryData.members.filter(x => x.id !== id);
        saveData(); loadMembers(); updateDashboard();
        showToast('✅ Member deleted!', 'success');
    }
}

// ===================================
// BORROW & RETURN
// Improvements:
//  - Issue: type student ID → student info auto-shows
//  - Issue: filter by class level, then pick book title
//  - Return: type student ID → their borrowed books appear
// ===================================

function setupBorrowReturn() {
    console.log('=== SETUP: Setting up borrow/return forms...');
    
    const borrowForm = document.getElementById('borrowForm');
    const issueBookBtn = document.getElementById('issueBookBtn');
    
    console.log('borrowForm element:', borrowForm);
    console.log('issueBookBtn element:', issueBookBtn);
    
    if (borrowForm) {
        // Primary: Form submit handler
        borrowForm.addEventListener('submit', function(e) { 
            console.log('✅ FORM SUBMIT EVENT FIRED!');
            e.preventDefault(); 
            borrowBook(); 
        });
        console.log('✅ Form submit listener attached');
    } else {
        console.error('❌ borrowForm element not found!');
    }
    
    // Backup: Direct button click handler (in case form submit is blocked somehow)
    if (issueBookBtn) {
        issueBookBtn.addEventListener('click', function(e) {
            console.log('✅ BUTTON CLICK EVENT FIRED!');
            // Only handle if form doesn't handle it
            if (e.defaultPrevented) return;
            e.preventDefault();
            borrowBook();
        });
        console.log('✅ Button click listener attached (backup)');
    } else {
        console.error('❌ issueBookBtn element not found!');
    }
    
    document.getElementById('returnForm').addEventListener('submit', function(e) { e.preventDefault(); returnBook(); });

    document.getElementById('borrowStudentId').addEventListener('input', function() {
        lookupBorrowStudent(this.value.trim());
    });
    document.getElementById('borrowClassLevel').addEventListener('change', function() {
        populateBookByClass(this.value);
    });
    document.getElementById('returnStudentId').addEventListener('input', function() {
        lookupReturnStudent(this.value.trim());
    });

    const today = new Date().toISOString().split('T')[0];
    document.getElementById('borrowDate').value = today;
    document.getElementById('returnDate').value = today;
    const due = new Date(); due.setDate(due.getDate() + 14);
    document.getElementById('dueDate').value = due.toISOString().split('T')[0];
}

function loadBorrowReturn() {
    populateBookByClass('');
    loadActiveLoans();
    document.getElementById('borrowStudentId').value = '';
    document.getElementById('borrowStudentInfo').innerHTML = '';
    document.getElementById('borrowMember').value = '';
    document.getElementById('returnStudentId').value = '';
    document.getElementById('returnStudentInfo').innerHTML = '';
    document.getElementById('returnTransaction').value = '';
}

function lookupBorrowStudent(val) {
    const info   = document.getElementById('borrowStudentInfo');
    const hidden = document.getElementById('borrowMember');
    if (!val) { info.innerHTML = ''; hidden.value = ''; return; }

    const m = libraryData.members.find(x => x.idNumber === val);
    if (!m) {
        info.innerHTML = '<div class="lookup-info lookup-error"><i class="fas fa-times-circle"></i> No student found with ID <strong>' + val + '</strong></div>';
        hidden.value = ''; return;
    }
    const hasBook = m.borrowedBooks.length > 0;
    info.innerHTML = '<div class="lookup-info ' + (hasBook ? 'lookup-warning' : 'lookup-success') + '">' +
        '<i class="fas fa-user-check"></i> <strong>' + m.name + '</strong> &nbsp;|&nbsp; Class: <strong>' + m.class + '</strong> &nbsp;|&nbsp; ' + m.contact +
        (hasBook ? '<br><span style="color:#ef4444;font-size:0.85rem;">⚠️ Has unreturned book(s) — cannot borrow!</span>' : '') +
        '</div>';
    hidden.value = m.id;
}

function populateBookByClass(classLevel) {
    console.log('=== populateBookByClass called with classLevel:', classLevel);
    const sel = document.getElementById('borrowBook');
    sel.innerHTML = '<option value="">Choose book...</option>';

    // Recalculate available for every book from transactions (prevents stale data)
    libraryData.books.forEach(function(b) {
        const activeBorrows = libraryData.transactions.filter(t => !t.returned && t.bookId === b.id).length;
        b.available = b.quantity - activeBorrows;
        if (b.available < 0) b.available = 0;
    });
    
    console.log('Total books in library:', libraryData.books.length);
    console.log('Active transactions:', libraryData.transactions.filter(t => !t.returned).length);

    // Group books by title + category + classLevel (treat duplicate entries as copies of same book)
    const bookGroups = {};
    libraryData.books.forEach(b => {
        // Create unique key for grouping: title|category|classLevel
        const key = `${b.title}|${b.category}|${b.classLevel}`;
        if (!bookGroups[key]) {
            bookGroups[key] = {
                title: b.title,
                author: b.author,
                category: b.category,
                isbn: b.isbn,
                classLevel: b.classLevel,
                shelf: b.shelf,
                totalQuantity: 0,
                totalAvailable: 0,
                bookIds: [] // Store all book IDs in this group
            };
        }
        bookGroups[key].totalQuantity += b.quantity;
        bookGroups[key].totalAvailable += b.available;
        if (b.available > 0) {
            bookGroups[key].bookIds.push(b.id); // Only add IDs of available copies
        }
    });
    
    console.log('Book groups created:', Object.keys(bookGroups).length);
    
    // Convert groups to array and filter
    let books = Object.values(bookGroups).filter(g => g.totalAvailable >= 1);
    console.log('Unique books with available copies:', books.length);
    
    if (classLevel) {
        books = books.filter(b => b.classLevel === classLevel);
        console.log(`Books for class ${classLevel}:`, books.length);
    }

    if (books.length === 0) {
        sel.innerHTML = '<option value="">No books available for this class</option>';
        sel.disabled = true;
        console.log('No available books found');
        return;
    }
    
    // Enable the select when books are available
    sel.disabled = false;

    books.forEach(g => {
        // Use the first available book ID from the group
        const bookId = g.bookIds[0];
        sel.innerHTML += '<option value="' + bookId + '">' +
            g.title +
            ' (' + g.totalAvailable + '/' + g.totalQuantity + ' available)' +
            ' | ISBN: ' + g.isbn +
            ' | Class: ' + (g.classLevel || 'General') +
            ' | Shelf: ' + g.shelf +
            '</option>';
    });
    
    console.log('Dropdown populated with', books.length, 'unique books');
}

function lookupReturnStudent(val) {
    const info   = document.getElementById('returnStudentInfo');
    const hidden = document.getElementById('returnTransaction');
    info.innerHTML = '';
    hidden.value   = '';

    if (!val) return;

    const m = libraryData.members.find(x => x.idNumber === val);
    if (!m) {
        info.innerHTML = '<div class="lookup-info lookup-error"><i class="fas fa-times-circle"></i> No student found with ID <strong>' + val + '</strong></div>';
        return;
    }

    const loans = libraryData.transactions.filter(t => !t.returned && t.memberId === m.id);

    if (loans.length === 0) {
        info.innerHTML =
            '<div class="lookup-info lookup-success">' +
            '<i class="fas fa-check-circle"></i>' +
            '<div><strong>' + m.name + '</strong> &nbsp;|&nbsp; Class: <strong>' + m.class + '</strong><br>' +
            '<span style="color:#16a34a;">No borrowed books — nothing to return.</span></div>' +
            '</div>';
        return;
    }

    // Student can only borrow 1 book at a time — auto-select it
    const t  = loans[0];
    const b  = libraryData.books.find(x => x.id === t.bookId);
    const dl = calculateDaysLeft(t.dueDate);
    const isOverdue = dl < 0;

    // Store transaction ID automatically — no dropdown needed
    hidden.value = t.id;

    info.innerHTML =
        '<div class="return-book-card">' +
          '<div class="return-book-card-header">' +
            '<i class="fas fa-user-check"></i>' +
            '<div><strong>' + m.name + '</strong> &nbsp;|&nbsp; Class: <strong>' + m.class + '</strong> &nbsp;|&nbsp; ' + m.contact + '</div>' +
          '</div>' +
          '<div class="return-book-card-body">' +
            '<div class="return-book-detail"><i class="fas fa-book"></i><span><strong>Book:</strong> ' + (b ? b.title : 'Unknown') + '</span></div>' +
            '<div class="return-book-detail"><i class="fas fa-user-edit"></i><span><strong>Author:</strong> ' + (b ? b.author : '—') + '</span></div>' +
            '<div class="return-book-detail"><i class="fas fa-barcode"></i><span><strong>ISBN:</strong> ' + (b ? b.isbn : '—') + '</span></div>' +
            '<div class="return-book-detail"><i class="fas fa-map-marker-alt"></i><span><strong>Shelf:</strong> ' + (b ? b.shelf : '—') + '</span></div>' +
            '<div class="return-book-detail"><i class="fas fa-calendar"></i><span><strong>Borrowed:</strong> ' + formatDate(t.borrowDate) + '</span></div>' +
            '<div class="return-book-detail"><i class="fas fa-calendar-check"></i><span><strong>Due Date:</strong> ' + formatDate(t.dueDate) + '</span></div>' +
            '<div class="return-book-detail">' +
              '<i class="fas fa-clock" style="color:' + (isOverdue ? '#ef4444' : '#10b981') + '"></i>' +
              '<span><strong>Status:</strong> <span class="status-badge ' + (isOverdue ? 'status-danger' : 'status-active') + '">' +
              (isOverdue ? '⚠️ ' + Math.abs(dl) + ' days overdue' : '✅ ' + dl + ' days remaining') +
              '</span></span>' +
            '</div>' +
          '</div>' +
          '<div class="return-book-card-footer"><i class="fas fa-info-circle"></i> Check book condition, confirm return date below, then click <strong>Return Book</strong>.</div>' +
        '</div>';
}

function borrowBook() {
    console.log('borrowBook() function called');
    
    if (!hasPermission('borrowBooks')) { 
        console.log('No permission to borrow books');
        showToast('❌ Only Librarian can issue books!', 'error'); 
        return; 
    }

    const memberId  = parseInt(document.getElementById('borrowMember').value);
    const bookId    = parseInt(document.getElementById('borrowBook').value);
    const borrowDate = document.getElementById('borrowDate').value;
    const dueDate   = document.getElementById('dueDate').value;
    
    console.log('Form values:', { memberId, bookId, borrowDate, dueDate });

    // Check member ID first
    if (!memberId || isNaN(memberId)) { 
        console.log('No member ID or invalid');
        showToast('❌ Please enter a valid Student ID!', 'error'); 
        return; 
    }
    
    // Check if book is selected
    if (!bookId || isNaN(bookId))   { 
        console.log('No book ID or invalid');
        const bookSelect = document.getElementById('borrowBook');
        if (bookSelect.disabled) {
            showToast('❌ No books available for the selected class!', 'error');
        } else {
            showToast('❌ Please select a book!', 'error');
        }
        return; 
    }
    
    // Check dates
    if (!borrowDate || !dueDate) {
        showToast('❌ Please fill in both borrow and due dates!', 'error');
        return;
    }

    const member = libraryData.members.find(m => m.id === memberId);
    const book   = libraryData.books.find(b => b.id === bookId);

    if (member.borrowedBooks.length > 0) { 
        showToast('❌ Student has unreturned book(s)!', 'error'); 
        return; 
    }

    // Recalculate real available copies from transactions (prevents stale data bugs)
    const activeBorrowsForBook = libraryData.transactions.filter(t => !t.returned && t.bookId === book.id).length;
    const realAvailable = book.quantity - activeBorrowsForBook;
    book.available = realAvailable; // sync

    // Check if this book is available
    if (realAvailable < 1) { 
        showToast('❌ No copies of this book available to borrow!', 'error'); 
        return; 
    }

    // All checks passed - proceed with borrowing
    const tx = { id: Date.now(), memberId, bookId, borrowDate, dueDate, returned: false, returnDate: null };
    libraryData.transactions.push(tx);
    member.borrowedBooks.push(tx.id);
    book.available--;

    saveData();
    document.getElementById('borrowForm').reset();
    document.getElementById('borrowStudentInfo').innerHTML = '';
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('borrowDate').value = today;
    const nd = new Date(); nd.setDate(nd.getDate() + 14);
    document.getElementById('dueDate').value = nd.toISOString().split('T')[0];

    loadBorrowReturn(); updateDashboard();
    showToast('✅ Book issued successfully!', 'success');
}

function returnBook() {
    if (!hasPermission('returnBooks')) { showToast('❌ Only Librarian can process returns!', 'error'); return; }

    const txId       = parseInt(document.getElementById('returnTransaction').value);
    const returnDate = document.getElementById('returnDate').value;
    if (!txId) { showToast('❌ Please select a transaction!', 'error'); return; }

    const tx     = libraryData.transactions.find(t => t.id === txId);
    const member = libraryData.members.find(m => m.id === tx.memberId);
    const book   = libraryData.books.find(b => b.id === tx.bookId);

    tx.returned   = true;
    tx.returnDate = returnDate;
    member.borrowedBooks = member.borrowedBooks.filter(id => id !== txId);
    book.available++;

    saveData();
    document.getElementById('returnForm').reset();
    document.getElementById('returnStudentInfo').innerHTML = '';
    document.getElementById('returnDate').value = new Date().toISOString().split('T')[0];

    loadBorrowReturn(); updateDashboard();
    showToast('✅ Book returned successfully!', 'success');
}

function loadActiveLoans() {
    const tbody  = document.getElementById('activeLoansTable');
    const active = libraryData.transactions.filter(t => !t.returned);
    const badge  = document.getElementById('activeLoansCount');
    if (badge) badge.textContent = active.length;

    if (active.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="table-empty"><i class="fas fa-inbox"></i><p>No active loans</p></td></tr>';
        return;
    }

    tbody.innerHTML = active.map(t => {
        const m  = libraryData.members.find(x => x.id === t.memberId);
        const b  = libraryData.books.find(x => x.id === t.bookId);
        const dl = calculateDaysLeft(t.dueDate);
        const sCls = dl < 0 ? 'status-danger' : dl <= 3 ? 'status-warning' : 'status-active';
        const sTxt = dl < 0 ? Math.abs(dl) + 'd overdue' : dl + 'd left';
        return '<tr><td>' + (m ? m.name : '—') + '</td><td>' + (b ? b.title : '—') + '</td>' +
            '<td>' + formatDate(t.borrowDate) + '</td><td>' + formatDate(t.dueDate) + '</td>' +
            '<td><span class="status-badge ' + sCls + '">' + sTxt + '</span></td>' +
            '<td>' + (m ? m.contact : '—') + '</td></tr>';
    }).join('');
}

// ===================================
// REPORTS
// Improvements:
//  - CSV export works (exports only active tab)
//  - Period filters: day/week/month/term/year
//  - Books Received tab added
//  - Charts: category pie + borrowing trend bar
// ===================================

function setupReports() {
    document.querySelectorAll('.report-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.report-section').forEach(s => s.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(this.getAttribute('data-report') + 'Report').classList.add('active');
        });
    });
    document.getElementById('printReport').addEventListener('click', () => window.print());
    document.getElementById('exportReportBtn').addEventListener('click', exportActiveReport);

    ['borrowedPeriod','borrowedClass','receivedPeriod','membersBorrowedPeriod','membersBorrowedStatus','membersBorrowedClass','inventoryFilter','overdueClass','allTransactionsClass'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', loadReports);
    });
}

function loadReports() {
    const now = new Date().toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' });
    ['borrowedReportDate','overdueReportDate','allReportDate','receivedReportDate','bySubjectReportDate','byClassReportDate','membersBorrowedReportDate','inventoryReportDate'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = now;
    });
    loadBorrowedReport();
    loadReceivedReport();
    loadOverdueReport();
    loadAllTransactionsReport();
    loadBooksBySubjectReport();
    loadBooksByClassReport();
    loadMembersBorrowedReport();
    loadInventoryReport();
    renderCharts();
}

function filterByPeriod(items, dateField, period) {
    const now   = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return items.filter(item => {
        const d = new Date(item[dateField]);
        if (isNaN(d)) return false;
        const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        switch(period) {
            case 'day':   return day.getTime() === today.getTime();
            case 'week':  { const ws = new Date(today); ws.setDate(today.getDate() - today.getDay()); return day >= ws && day <= today; }
            case 'month': return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
            case 'term':  { const t = now.getMonth() < 4 ? 0 : now.getMonth() < 8 ? 1 : 2; const dt = d.getMonth() < 4 ? 0 : d.getMonth() < 8 ? 1 : 2; return d.getFullYear() === now.getFullYear() && dt === t; }
            case 'year':  return d.getFullYear() === now.getFullYear();
            default:      return true;
        }
    });
}

function loadBorrowedReport() {
    const tbody  = document.getElementById('borrowedReportTable');
    const period = (document.getElementById('borrowedPeriod') || {}).value || 'all';
    const classFilter = (document.getElementById('borrowedClass') || {}).value || 'all';
    
    let active   = libraryData.transactions.filter(t => !t.returned);
    active       = filterByPeriod(active, 'borrowDate', period);
    
    // Filter by class
    if (classFilter !== 'all') {
        active = active.filter(t => {
            const m = libraryData.members.find(x => x.id === t.memberId);
            return m && m.class === classFilter;
        });
    }

    if (active.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;">No borrowed books match the selected filters</td></tr>'; 
        return; 
    }
    
    tbody.innerHTML = active.map(t => {
        const m  = libraryData.members.find(x => x.id === t.memberId);
        const b  = libraryData.books.find(x => x.id === t.bookId);
        const dl = calculateDaysLeft(t.dueDate);
        return '<tr><td>' + (m ? m.idNumber : '—') + '</td><td>' + (m ? m.name : '—') + '</td>' +
            '<td>' + (m ? m.class : '—') + '</td>' +
            '<td>' + (b ? b.title : '—') + '</td><td>' + (b ? b.isbn : '—') + '</td>' +
            '<td>' + formatDate(t.borrowDate) + '</td><td>' + formatDate(t.dueDate) + '</td>' +
            '<td><span class="status-badge ' + (dl < 0 ? 'status-danger' : dl < 3 ? 'status-warning' : 'status-success') + '">' + dl + ' days</span></td></tr>';
    }).join('');
}

function loadReceivedReport() {
    const tbody  = document.getElementById('receivedReportTable');
    if (!tbody) return;
    const period = (document.getElementById('receivedPeriod') || {}).value || 'all';
    let books    = libraryData.books.filter(b => b.dateAdded);
    books        = filterByPeriod(books, 'dateAdded', period);

    if (books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;">' + (period === 'all' ? 'No books have a date recorded yet.' : 'No books received in this period.') + '</td></tr>'; return;
    }
    tbody.innerHTML = books.map(b => '<tr><td>' + b.isbn + '</td><td>' + b.title + '</td><td>' + b.author + '</td><td>' + (b.classLevel || '—') + '</td><td>' + b.quantity + '</td><td>' + formatDate(b.dateAdded) + '</td></tr>').join('');
}

function loadOverdueReport() {
    const tbody = document.getElementById('overdueReportTable');
    const classFilter = (document.getElementById('overdueClass') || {}).value || 'all';
    
    let overdue = getOverdueTransactions();
    
    // Filter by class
    if (classFilter !== 'all') {
        overdue = overdue.filter(t => {
            const m = libraryData.members.find(x => x.id === t.memberId);
            return m && m.class === classFilter;
        });
    }
    
    if (overdue.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;color:green;">✅ No overdue books for the selected class!</td></tr>'; 
        return; 
    }
    
    tbody.innerHTML = overdue.map(t => {
        const m  = libraryData.members.find(x => x.id === t.memberId);
        const b  = libraryData.books.find(x => x.id === t.bookId);
        const do_ = Math.abs(calculateDaysLeft(t.dueDate));
        return '<tr><td>' + (m ? m.idNumber : '—') + '</td><td>' + (m ? m.name : '—') + '</td>' +
            '<td>' + (m ? m.class : '—') + '</td>' +
            '<td>' + (b ? b.title : '—') + '</td><td>' + (b ? b.isbn : '—') + '</td>' +
            '<td>' + formatDate(t.dueDate) + '</td><td><span class="status-badge status-danger">' + do_ + ' days</span></td>' +
            '<td>' + (m ? m.contact : '—') + '</td></tr>';
    }).join('');
}

function loadAllTransactionsReport() {
    const tbody = document.getElementById('allReportTable');
    const classFilter = (document.getElementById('allTransactionsClass') || {}).value || 'all';
    
    let transactions = [...libraryData.transactions];
    
    // Filter by class
    if (classFilter !== 'all') {
        transactions = transactions.filter(t => {
            const m = libraryData.members.find(x => x.id === t.memberId);
            return m && m.class === classFilter;
        });
    }
    
    if (transactions.length === 0) { 
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">No transactions match the selected filters</td></tr>'; 
        return; 
    }
    
    tbody.innerHTML = transactions.sort((a,b) => new Date(b.borrowDate) - new Date(a.borrowDate)).map(t => {
        const m  = libraryData.members.find(x => x.id === t.memberId);
        const b  = libraryData.books.find(x => x.id === t.bookId);
        const sc = t.returned ? 'status-success' : 'status-warning';
        return '<tr><td>' + formatDate(t.returned ? t.returnDate : t.borrowDate) + '</td><td>' + (m ? m.name : '—') + '</td>' +
            '<td>' + (m ? m.class : '—') + '</td>' +
            '<td>' + (b ? b.title : '—') + '</td><td>' + (b ? b.isbn : '—') + '</td>' +
            '<td>' + (t.returned ? 'Return' : 'Borrow') + '</td><td><span class="status-badge ' + sc + '">' + (t.returned ? 'Completed' : 'Active') + '</span></td></tr>';
    }).join('');
}

function loadBooksBySubjectReport() {
    const tbody = document.getElementById('bySubjectReportTable');
    if (!tbody) return;
    
    if (libraryData.books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;">No books to display</td></tr>';
        return;
    }

    // Group books by subject and sort
    const booksBySubject = {};
    libraryData.books.forEach(book => {
        const subject = book.category || 'Unknown';
        if (!booksBySubject[subject]) {
            booksBySubject[subject] = [];
        }
        booksBySubject[subject].push(book);
    });

    // Sort subjects alphabetically
    const sortedSubjects = Object.keys(booksBySubject).sort();

    let html = '';
    sortedSubjects.forEach(subject => {
        const books = booksBySubject[subject].sort((a, b) => a.title.localeCompare(b.title));
        books.forEach((book, index) => {
            const borrowed = book.quantity - book.available;
            html += '<tr>' +
                '<td>' + (index === 0 ? '<strong>' + subject + '</strong>' : '') + '</td>' +
                '<td>' + book.title + '</td>' +
                '<td>' + book.author + '</td>' +
                '<td>' + (book.classLevel || '—') + '</td>' +
                '<td>' + book.isbn + '</td>' +
                '<td>' + book.quantity + '</td>' +
                '<td><span class="status-badge status-success">' + book.available + '</span></td>' +
                '<td><span class="status-badge ' + (borrowed > 0 ? 'status-warning' : 'status-muted') + '">' + borrowed + '</span></td>' +
                '</tr>';
        });
    });

    tbody.innerHTML = html;
}

function loadBooksByClassReport() {
    const tbody = document.getElementById('byClassReportTable');
    if (!tbody) return;
    
    if (libraryData.books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;">No books to display</td></tr>';
        return;
    }

    // Group books by class level
    const booksByClass = {};
    const classOrder = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'General'];
    
    libraryData.books.forEach(book => {
        const classLevel = book.classLevel || 'Unknown';
        if (!booksByClass[classLevel]) {
            booksByClass[classLevel] = [];
        }
        booksByClass[classLevel].push(book);
    });

    // Sort classes in the specified order
    const sortedClasses = Object.keys(booksByClass).sort((a, b) => {
        const aIndex = classOrder.indexOf(a);
        const bIndex = classOrder.indexOf(b);
        if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
    });

    let html = '';
    sortedClasses.forEach(classLevel => {
        const books = booksByClass[classLevel].sort((a, b) => a.title.localeCompare(b.title));
        books.forEach((book, index) => {
            const borrowed = book.quantity - book.available;
            html += '<tr>' +
                '<td>' + (index === 0 ? '<strong>' + classLevel + '</strong>' : '') + '</td>' +
                '<td>' + book.title + '</td>' +
                '<td>' + book.author + '</td>' +
                '<td>' + (book.category || '—') + '</td>' +
                '<td>' + book.isbn + '</td>' +
                '<td>' + book.quantity + '</td>' +
                '<td><span class="status-badge status-success">' + book.available + '</span></td>' +
                '<td><span class="status-badge ' + (borrowed > 0 ? 'status-warning' : 'status-muted') + '">' + borrowed + '</span></td>' +
                '</tr>';
        });
    });

    tbody.innerHTML = html;
}

function loadMembersBorrowedReport() {
    const tbody = document.getElementById('membersBorrowedReportTable');
    if (!tbody) return;

    const period = (document.getElementById('membersBorrowedPeriod') || {}).value || 'all';
    const status = (document.getElementById('membersBorrowedStatus') || {}).value || 'all';
    const classFilter = (document.getElementById('membersBorrowedClass') || {}).value || 'all';

    // Create member statistics
    const memberStats = {};
    
    libraryData.members.forEach(member => {
        memberStats[member.id] = {
            member: member,
            totalBorrowed: 0,
            currentlyBorrowed: 0,
            returned: 0,
            overdue: 0
        };
    });

    // Filter transactions by period
    let transactions = libraryData.transactions;
    if (period !== 'all') {
        transactions = filterByPeriod(transactions, 'borrowDate', period);
    }

    // Calculate statistics for each member
    transactions.forEach(trans => {
        if (memberStats[trans.memberId]) {
            memberStats[trans.memberId].totalBorrowed++;
            
            if (!trans.returned) {
                memberStats[trans.memberId].currentlyBorrowed++;
                
                // Check if overdue
                const daysLeft = calculateDaysLeft(trans.dueDate);
                if (daysLeft < 0) {
                    memberStats[trans.memberId].overdue++;
                }
            } else {
                memberStats[trans.memberId].returned++;
            }
        }
    });

    // Filter by status
    let filteredMembers = Object.values(memberStats);
    
    if (status === 'active') {
        filteredMembers = filteredMembers.filter(stat => stat.currentlyBorrowed > 0);
    } else if (status === 'returned') {
        filteredMembers = filteredMembers.filter(stat => stat.totalBorrowed > 0 && stat.currentlyBorrowed === 0);
    } else if (status === 'notBorrowing') {
        // Members who are NOT currently borrowing (includes those who never borrowed and those who returned all)
        filteredMembers = filteredMembers.filter(stat => stat.currentlyBorrowed === 0);
    } else {
        // For 'all', only show members who have borrowed at least once
        filteredMembers = filteredMembers.filter(stat => stat.totalBorrowed > 0);
    }

    // Filter by class
    if (classFilter !== 'all') {
        filteredMembers = filteredMembers.filter(stat => stat.member.class === classFilter);
    }

    if (filteredMembers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;">No members match the selected filters</td></tr>';
        return;
    }

    // Sort by total borrowed (descending)
    filteredMembers.sort((a, b) => b.totalBorrowed - a.totalBorrowed);

    tbody.innerHTML = filteredMembers.map(stat => {
        const m = stat.member;
        return '<tr>' +
            '<td>' + m.idNumber + '</td>' +
            '<td>' + m.name + '</td>' +
            '<td>' + m.class + '</td>' +
            '<td><strong>' + stat.totalBorrowed + '</strong></td>' +
            '<td><span class="status-badge ' + (stat.currentlyBorrowed > 0 ? 'status-warning' : 'status-muted') + '">' + stat.currentlyBorrowed + '</span></td>' +
            '<td><span class="status-badge status-success">' + stat.returned + '</span></td>' +
            '<td><span class="status-badge ' + (stat.overdue > 0 ? 'status-danger' : 'status-muted') + '">' + stat.overdue + '</span></td>' +
            '<td>' + m.contact + '</td>' +
            '</tr>';
    }).join('');
}

function loadInventoryReport() {
    const tbody = document.getElementById('inventoryReportTable');
    if (!tbody) return;

    const filter = (document.getElementById('inventoryFilter') || {}).value || 'all';

    if (libraryData.books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:2rem;">No books in inventory</td></tr>';
        return;
    }

    // Filter books based on selection
    let books = libraryData.books;
    
    if (filter === 'available') {
        books = books.filter(b => b.available > 0);
    } else if (filter === 'borrowed') {
        books = books.filter(b => b.available < b.quantity);
    } else if (filter === 'lowStock') {
        books = books.filter(b => b.available <= 2);
    }

    if (books.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:2rem;">No books match this filter</td></tr>';
        return;
    }

    // Sort books by title
    books.sort((a, b) => a.title.localeCompare(b.title));

    tbody.innerHTML = books.map(book => {
        const borrowed = book.quantity - book.available;
        let statusBadge = '';
        let statusText = '';
        
        if (book.available === 0) {
            statusBadge = 'status-danger';
            statusText = 'All Borrowed';
        } else if (book.available <= 2) {
            statusBadge = 'status-warning';
            statusText = 'Low Stock';
        } else {
            statusBadge = 'status-success';
            statusText = 'Available';
        }

        return '<tr>' +
            '<td>' + book.isbn + '</td>' +
            '<td>' + book.title + '</td>' +
            '<td>' + book.author + '</td>' +
            '<td>' + (book.category || '—') + '</td>' +
            '<td>' + (book.classLevel || '—') + '</td>' +
            '<td>' + (book.shelf || '—') + '</td>' +
            '<td>' + book.quantity + '</td>' +
            '<td><span class="status-badge status-success">' + book.available + '</span></td>' +
            '<td><span class="status-badge ' + (borrowed > 0 ? 'status-warning' : 'status-muted') + '">' + borrowed + '</span></td>' +
            '<td><span class="status-badge ' + statusBadge + '">' + statusText + '</span></td>' +
            '</tr>';
    }).join('');
}

function exportActiveReport() {
    const tab = document.querySelector('.report-tab.active');
    if (!tab) { showToast('No report selected', 'error'); return; }
    const type = tab.getAttribute('data-report');
    let headers = [], rows = [], filename = '';

    if (type === 'borrowed') {
        headers  = ['Member ID','Member Name','Class','Book Title','ISBN','Borrow Date','Due Date','Days Left'];
        filename = 'borrowed_books.csv';
        const period = (document.getElementById('borrowedPeriod') || {}).value || 'all';
        const classFilter = (document.getElementById('borrowedClass') || {}).value || 'all';
        let data = filterByPeriod(libraryData.transactions.filter(t => !t.returned), 'borrowDate', period);
        // Apply class filter
        if (classFilter !== 'all') {
            data = data.filter(t => {
                const m = libraryData.members.find(x => x.id === t.memberId);
                return m && m.class === classFilter;
            });
        }
        rows = data.map(t => { const m = libraryData.members.find(x => x.id === t.memberId); const b = libraryData.books.find(x => x.id === t.bookId); return [m ? m.idNumber : '', m ? m.name : '', m ? m.class : '', b ? b.title : '', b ? b.isbn : '', t.borrowDate, t.dueDate, calculateDaysLeft(t.dueDate)]; });
    } else if (type === 'overdue') {
        headers  = ['Member ID','Member Name','Class','Book Title','ISBN','Due Date','Days Overdue','Contact'];
        filename = 'overdue_books.csv';
        const classFilter = (document.getElementById('overdueClass') || {}).value || 'all';
        let overdueData = getOverdueTransactions();
        // Apply class filter
        if (classFilter !== 'all') {
            overdueData = overdueData.filter(t => {
                const m = libraryData.members.find(x => x.id === t.memberId);
                return m && m.class === classFilter;
            });
        }
        rows = overdueData.map(t => { const m = libraryData.members.find(x => x.id === t.memberId); const b = libraryData.books.find(x => x.id === t.bookId); return [m ? m.idNumber : '', m ? m.name : '', m ? m.class : '', b ? b.title : '', b ? b.isbn : '', t.dueDate, Math.abs(calculateDaysLeft(t.dueDate)), m ? m.contact : '']; });
    } else if (type === 'received') {
        headers  = ['ISBN','Title','Author','Class','Copies','Date Added'];
        filename = 'books_received.csv';
        const period = (document.getElementById('receivedPeriod') || {}).value || 'all';
        rows = filterByPeriod(libraryData.books.filter(b => b.dateAdded), 'dateAdded', period).map(b => [b.isbn, b.title, b.author, b.classLevel || '', b.quantity, b.dateAdded]);
    } else if (type === 'bySubject') {
        headers  = ['Subject','Title','Author','Class Level','ISBN','Total Copies','Available','Borrowed'];
        filename = 'books_by_subject.csv';
        const booksBySubject = {};
        libraryData.books.forEach(book => {
            const subject = book.category || 'Unknown';
            if (!booksBySubject[subject]) booksBySubject[subject] = [];
            booksBySubject[subject].push(book);
        });
        const sortedSubjects = Object.keys(booksBySubject).sort();
        sortedSubjects.forEach(subject => {
            booksBySubject[subject].sort((a, b) => a.title.localeCompare(b.title)).forEach(book => {
                rows.push([subject, book.title, book.author, book.classLevel || '', book.isbn, book.quantity, book.available, book.quantity - book.available]);
            });
        });
    } else if (type === 'byClass') {
        headers  = ['Class Level','Title','Author','Subject','ISBN','Total Copies','Available','Borrowed'];
        filename = 'books_by_class.csv';
        const booksByClass = {};
        const classOrder = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'General'];
        libraryData.books.forEach(book => {
            const classLevel = book.classLevel || 'Unknown';
            if (!booksByClass[classLevel]) booksByClass[classLevel] = [];
            booksByClass[classLevel].push(book);
        });
        const sortedClasses = Object.keys(booksByClass).sort((a, b) => {
            const aIndex = classOrder.indexOf(a);
            const bIndex = classOrder.indexOf(b);
            if (aIndex === -1 && bIndex === -1) return a.localeCompare(b);
            if (aIndex === -1) return 1;
            if (bIndex === -1) return -1;
            return aIndex - bIndex;
        });
        sortedClasses.forEach(classLevel => {
            booksByClass[classLevel].sort((a, b) => a.title.localeCompare(b.title)).forEach(book => {
                rows.push([classLevel, book.title, book.author, book.category || '', book.isbn, book.quantity, book.available, book.quantity - book.available]);
            });
        });
    } else if (type === 'membersBorrowed') {
        headers  = ['Member ID','Member Name','Class','Total Borrowed','Currently Borrowed','Returned','Overdue','Contact'];
        filename = 'members_borrowing_history.csv';
        const period = (document.getElementById('membersBorrowedPeriod') || {}).value || 'all';
        const status = (document.getElementById('membersBorrowedStatus') || {}).value || 'all';
        const classFilter = (document.getElementById('membersBorrowedClass') || {}).value || 'all';
        const memberStats = {};
        libraryData.members.forEach(member => {
            memberStats[member.id] = { member: member, totalBorrowed: 0, currentlyBorrowed: 0, returned: 0, overdue: 0 };
        });
        let transactions = period !== 'all' ? filterByPeriod(libraryData.transactions, 'borrowDate', period) : libraryData.transactions;
        transactions.forEach(trans => {
            if (memberStats[trans.memberId]) {
                memberStats[trans.memberId].totalBorrowed++;
                if (!trans.returned) {
                    memberStats[trans.memberId].currentlyBorrowed++;
                    if (calculateDaysLeft(trans.dueDate) < 0) memberStats[trans.memberId].overdue++;
                } else {
                    memberStats[trans.memberId].returned++;
                }
            }
        });
        let filteredMembers = Object.values(memberStats);
        if (status === 'active') filteredMembers = filteredMembers.filter(stat => stat.currentlyBorrowed > 0);
        else if (status === 'returned') filteredMembers = filteredMembers.filter(stat => stat.totalBorrowed > 0 && stat.currentlyBorrowed === 0);
        else if (status === 'notBorrowing') filteredMembers = filteredMembers.filter(stat => stat.currentlyBorrowed === 0);
        else filteredMembers = filteredMembers.filter(stat => stat.totalBorrowed > 0);
        // Apply class filter
        if (classFilter !== 'all') {
            filteredMembers = filteredMembers.filter(stat => stat.member.class === classFilter);
        }
        filteredMembers.sort((a, b) => b.totalBorrowed - a.totalBorrowed);
        rows = filteredMembers.map(stat => {
            const m = stat.member;
            return [m.idNumber, m.name, m.class, stat.totalBorrowed, stat.currentlyBorrowed, stat.returned, stat.overdue, m.contact];
        });
    } else if (type === 'inventory') {
        headers  = ['ISBN','Title','Author','Subject','Class Level','Shelf','Total Copies','Available','Borrowed','Status'];
        filename = 'books_inventory.csv';
        const filter = (document.getElementById('inventoryFilter') || {}).value || 'all';
        let books = libraryData.books;
        if (filter === 'available') books = books.filter(b => b.available > 0);
        else if (filter === 'borrowed') books = books.filter(b => b.available < b.quantity);
        else if (filter === 'lowStock') books = books.filter(b => b.available <= 2);
        books.sort((a, b) => a.title.localeCompare(b.title));
        rows = books.map(book => {
            const borrowed = book.quantity - book.available;
            let status = book.available === 0 ? 'All Borrowed' : book.available <= 2 ? 'Low Stock' : 'Available';
            return [book.isbn, book.title, book.author, book.category || '', book.classLevel || '', book.shelf || '', book.quantity, book.available, borrowed, status];
        });
    } else {
        headers  = ['Date','Member','Class','Book Title','ISBN','Type','Status'];
        filename = 'all_transactions.csv';
        const classFilter = (document.getElementById('allTransactionsClass') || {}).value || 'all';
        let transactions = [...libraryData.transactions];
        // Apply class filter
        if (classFilter !== 'all') {
            transactions = transactions.filter(t => {
                const m = libraryData.members.find(x => x.id === t.memberId);
                return m && m.class === classFilter;
            });
        }
        rows = transactions.sort((a,b) => new Date(b.borrowDate) - new Date(a.borrowDate)).map(t => { const m = libraryData.members.find(x => x.id === t.memberId); const b = libraryData.books.find(x => x.id === t.bookId); return [t.returned ? t.returnDate : t.borrowDate, m ? m.name : '', m ? m.class : '', b ? b.title : '', b ? b.isbn : '', t.returned ? 'Return' : 'Borrow', t.returned ? 'Completed' : 'Active']; });
    }

    const csv  = [headers, ...rows].map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a'); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
    showToast('✅ CSV exported!', 'success');
}

function renderCharts() {
    renderSummaryStats();
    renderCategoryChart();
    renderTrendChart();
    renderClassChart();
    renderBorrowReturnChart();
    renderSubjectChart();
}

// ── Summary Stats Cards ──────────────────────────────────────────────────────
function renderSummaryStats() {
    const el = document.getElementById('chartSummaryStats');
    if (!el) return;
    const totalBooks     = libraryData.books.length;
    const totalMembers   = libraryData.members.length;
    const totalBorrowed  = libraryData.transactions.filter(t => !t.returned).length;
    const totalReturned  = libraryData.transactions.filter(t => t.returned).length;
    const totalOverdue   = getOverdueTransactions().length;
    const totalReceived  = libraryData.books.length;
    const availableBooks = libraryData.books.filter(b => b.available === 1).length;

    const stats = [
        { icon: 'fa-book',               label: 'Total Books',       val: totalBooks,    color: '#2563eb' },
        { icon: 'fa-check-circle',        label: 'Available',         val: availableBooks,color: '#10b981' },
        { icon: 'fa-book-open',           label: 'Borrowed',          val: totalBorrowed, color: '#f59e0b' },
        { icon: 'fa-undo',                label: 'Returned',          val: totalReturned, color: '#8b5cf6' },
        { icon: 'fa-exclamation-triangle',label: 'Overdue',           val: totalOverdue,  color: '#ef4444' },
        { icon: 'fa-users',               label: 'Members',           val: totalMembers,  color: '#06b6d4' },
    ];

    el.innerHTML = stats.map(s =>
        '<div class="chart-stat-card" style="border-top:4px solid ' + s.color + ';">' +
        '<i class="fas ' + s.icon + '" style="color:' + s.color + ';font-size:1.5rem;margin-bottom:0.4rem;"></i>' +
        '<div class="chart-stat-val" style="color:' + s.color + ';">' + s.val + '</div>' +
        '<div class="chart-stat-lbl">' + s.label + '</div>' +
        '</div>'
    ).join('');
}

// ── Chart 1: Books by Category (Pie) ────────────────────────────────────────
function renderCategoryChart() {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cats = {};
    libraryData.books.forEach(b => { cats[b.category] = (cats[b.category] || 0) + 1; });
    const labels = Object.keys(cats);
    const vals   = Object.values(cats);
    const total  = vals.reduce((a, b) => a + b, 0);
    if (total === 0) { ctx.fillStyle='#94a3b8'; ctx.font='14px Arial'; ctx.textAlign='center'; ctx.fillText('No data yet', canvas.width/2, canvas.height/2); return; }

    const colors = ['#2563eb','#10b981','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#f97316','#84cc16','#ec4899','#64748b','#14b8a6','#a855f7'];
    const W = canvas.width, H = canvas.height;
    const cx = W * 0.33, cy = H / 2, r = Math.min(cx, cy) - 20;

    let angle = -Math.PI / 2;
    labels.forEach((lbl, i) => {
        const slice = (vals[i] / total) * 2 * Math.PI;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, angle, angle + slice); ctx.closePath();
        ctx.fillStyle = colors[i % colors.length]; ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        angle += slice;
    });

    // Legend
    labels.forEach((lbl, i) => {
        const lx = W * 0.66, ly = 18 + i * 22;
        if (ly + 10 > H) return;
        ctx.fillStyle = colors[i % colors.length]; ctx.fillRect(lx, ly, 12, 12);
        ctx.fillStyle = '#334155'; ctx.font = '11px Arial'; ctx.textAlign = 'left';
        ctx.fillText(lbl + ' (' + vals[i] + ')', lx + 16, ly + 10);
    });
}

// ── Chart 2: Borrowing Trend Bar (6 months) ─────────────────────────────────
function renderTrendChart() {
    const canvas = document.getElementById('trendChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const months = [], counts = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(); d.setMonth(d.getMonth() - i);
        months.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        counts.push(libraryData.transactions.filter(t => {
            const td = new Date(t.borrowDate);
            return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth();
        }).length);
    }
    drawBarChart(ctx, canvas.width, canvas.height, months, counts, '#2563eb', 'Borrows');
}

// ── Chart 3: Books per Class Level (Stacked Available/Borrowed Bar) ────────────
function renderClassChart() {
    const canvas = document.getElementById('classChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const classes   = ['S1','S2','S3','S4','S5','S6','General'];
    const colors    = ['#6366f1','#2563eb','#0891b2','#10b981','#f59e0b','#ef4444','#8b5cf6'];
    const available = classes.map(cls => libraryData.books.filter(b => b.classLevel === cls && b.available > 0).length);
    const borrowed  = classes.map(cls => libraryData.books.filter(b => b.classLevel === cls && b.available === 0).length);
    const totals    = classes.map((_, i) => available[i] + borrowed[i]);
    const total     = totals.reduce((a, b) => a + b, 0);

    if (total === 0) {
        ctx.fillStyle = '#94a3b8'; ctx.font = '14px Arial'; ctx.textAlign = 'center';
        ctx.fillText('No books added yet', W / 2, H / 2); return;
    }

    const pL = 42, pR = 18, pT = 36, pB = 44;
    const cW = W - pL - pR, cH = H - pT - pB;
    const max = Math.max(...totals, 1);
    const n   = classes.length;
    const slotW = cW / n;
    const barW  = slotW * 0.58;

    // Grid lines & Y-axis labels
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
    const steps = 4;
    for (let i = 0; i <= steps; i++) {
        const y   = pT + (cH / steps) * i;
        const val = Math.round(max - (max / steps) * i);
        ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(pL + cW, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px Arial'; ctx.textAlign = 'right';
        ctx.fillText(val, pL - 5, y + 4);
    }

    // Bars (stacked: available bottom, borrowed on top)
    classes.forEach((cls, i) => {
        const x      = pL + slotW * i + (slotW - barW) / 2;
        const avail  = available[i];
        const borrow = borrowed[i];
        const ttl    = avail + borrow;

        // Available portion (solid color)
        if (avail > 0) {
            const bh = (avail / max) * cH;
            const y  = pT + cH - (ttl / max) * cH;
            ctx.fillStyle = colors[i];
            ctx.fillRect(x, y + (borrow / max) * cH, barW, bh);
        }

        // Borrowed portion (hatched / darker shade on top)
        if (borrow > 0) {
            const bh = (borrow / max) * cH;
            const y  = pT + cH - (ttl / max) * cH;
            // Darker shade for borrowed
            ctx.fillStyle = 'rgba(0,0,0,0.28)';
            ctx.fillRect(x, y, barW, bh);
            ctx.fillStyle = colors[i];
            ctx.globalAlpha = 0.55;
            ctx.fillRect(x, y, barW, bh);
            ctx.globalAlpha = 1;
        }

        // Total label on top of bar
        if (ttl > 0) {
            const topY = pT + cH - (ttl / max) * cH - 5;
            ctx.fillStyle = '#1e293b'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
            ctx.fillText(ttl, x + barW / 2, topY);
        } else {
            // Empty bar placeholder
            ctx.fillStyle = '#e2e8f0';
            ctx.fillRect(x, pT + cH - 2, barW, 2);
        }

        // Class label below bar
        ctx.fillStyle = '#334155'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'center';
        ctx.fillText(cls, x + barW / 2, H - pB + 14);

        // Dot of color below label
        ctx.fillStyle = colors[i];
        ctx.beginPath(); ctx.arc(x + barW / 2, H - pB + 26, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Legend (top right)
    const legendX = pL + cW - 120;
    ctx.fillStyle = colors[0]; ctx.fillRect(legendX, 8, 10, 10);
    ctx.fillStyle = '#334155'; ctx.font = '10px Arial'; ctx.textAlign = 'left';
    ctx.fillText('Available', legendX + 14, 17);

    ctx.fillStyle = 'rgba(80,80,80,0.55)'; ctx.fillRect(legendX + 72, 8, 10, 10);
    ctx.fillStyle = '#334155';
    ctx.fillText('Borrowed', legendX + 86, 17);
}

// ── Chart 4: Borrowed vs Returned Line/Bar (6 months) ───────────────────────
function renderBorrowReturnChart() {
    const canvas = document.getElementById('borrowReturnChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const months = [], borrowed = [], returned = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(); d.setMonth(d.getMonth() - i);
        months.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        borrowed.push(libraryData.transactions.filter(t => {
            const td = new Date(t.borrowDate);
            return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth();
        }).length);
        returned.push(libraryData.transactions.filter(t => {
            if (!t.returned || !t.returnDate) return false;
            const td = new Date(t.returnDate);
            return td.getFullYear() === d.getFullYear() && td.getMonth() === d.getMonth();
        }).length);
    }

    const W = canvas.width, H = canvas.height;
    const pL = 38, pR = 15, pT = 30, pB = 36;
    const cW = W - pL - pR, cH = H - pT - pB;
    const max = Math.max(...borrowed, ...returned, 1);
    const n   = months.length;

    // Grid lines
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = pT + (cH / 4) * i;
        ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(pL + cW, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px Arial'; ctx.textAlign = 'right';
        ctx.fillText(Math.round(max - (max / 4) * i), pL - 4, y + 4);
    }

    // Draw two grouped bars per month
    const slotW  = cW / n;
    const barW   = slotW * 0.3;
    const colors = ['#2563eb', '#10b981'];
    const datasets = [borrowed, returned];
    const dlabels  = ['Borrowed', 'Returned'];

    datasets.forEach((data, di) => {
        data.forEach((val, i) => {
            const bh = (val / max) * cH;
            const x  = pL + slotW * i + slotW * 0.1 + di * (barW + 2);
            const y  = pT + cH - bh;
            ctx.fillStyle = colors[di];
            ctx.fillRect(x, y, barW, bh);
            if (val > 0) {
                ctx.fillStyle = '#fff'; ctx.font = 'bold 9px Arial'; ctx.textAlign = 'center';
                ctx.fillText(val, x + barW / 2, y + 11);
            }
        });
    });

    // X labels
    months.forEach((m, i) => {
        const x = pL + slotW * i + slotW / 2;
        ctx.fillStyle = '#334155'; ctx.font = '10px Arial'; ctx.textAlign = 'center';
        ctx.fillText(m, x, H - 4);
    });

    // Legend
    dlabels.forEach((lbl, i) => {
        ctx.fillStyle = colors[i]; ctx.fillRect(pL + i * 90, 6, 12, 12);
        ctx.fillStyle = '#334155'; ctx.font = '11px Arial'; ctx.textAlign = 'left';
        ctx.fillText(lbl, pL + i * 90 + 16, 16);
    });
}

// ── Chart 5: Books per Subject (Horizontal Bar) ──────────────────────────────
function renderSubjectChart() {
    const canvas = document.getElementById('subjectChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // Count books per category (subject)
    const subjectMap = {};
    libraryData.books.forEach(b => {
        const subj = b.category || 'Unknown';
        if (!subjectMap[subj]) subjectMap[subj] = { available: 0, borrowed: 0 };
        if (b.available > 0) subjectMap[subj].available++;
        else subjectMap[subj].borrowed++;
    });

    const subjects = Object.keys(subjectMap).sort((a, b) => {
        const ta = subjectMap[a].available + subjectMap[a].borrowed;
        const tb = subjectMap[b].available + subjectMap[b].borrowed;
        return tb - ta; // sort descending by total
    });

    if (subjects.length === 0) {
        ctx.fillStyle = '#94a3b8'; ctx.font = '14px Arial'; ctx.textAlign = 'center';
        ctx.fillText('No books added yet', W / 2, H / 2); return;
    }

    const colors = ['#6366f1','#2563eb','#0891b2','#10b981','#f59e0b','#ef4444','#8b5cf6',
                    '#06b6d4','#f97316','#84cc16','#ec4899','#14b8a6','#a855f7','#64748b','#e11d48','#059669','#d97706'];

    const pL = 130, pR = 50, pT = 30, pB = 20;
    const cW  = W - pL - pR;
    const rowH = (H - pT - pB) / subjects.length;
    const barH = Math.min(rowH * 0.52, 22);
    const totals = subjects.map(s => subjectMap[s].available + subjectMap[s].borrowed);
    const max    = Math.max(...totals, 1);

    // Vertical grid lines
    const gridSteps = 5;
    for (let i = 0; i <= gridSteps; i++) {
        const x   = pL + (cW / gridSteps) * i;
        const val = Math.round((max / gridSteps) * i);
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, pT); ctx.lineTo(x, H - pB); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px Arial'; ctx.textAlign = 'center';
        ctx.fillText(val, x, pT - 6);
    }

    // Draw each subject row
    subjects.forEach((subj, i) => {
        const y      = pT + rowH * i + (rowH - barH) / 2;
        const avail  = subjectMap[subj].available;
        const borrow = subjectMap[subj].borrowed;
        const total  = avail + borrow;
        const color  = colors[i % colors.length];

        // Subject label (left)
        ctx.fillStyle = '#334155'; ctx.font = '11px Arial'; ctx.textAlign = 'right';
        const shortLabel = subj.length > 18 ? subj.substring(0, 17) + '…' : subj;
        ctx.fillText(shortLabel, pL - 8, y + barH / 2 + 4);

        // Color dot
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(pL - 3, y + barH / 2, 4, 0, Math.PI * 2); ctx.fill();

        // Available bar (solid)
        if (avail > 0) {
            const bw = (avail / max) * cW;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(pL, y, bw, barH, 3) : ctx.rect(pL, y, bw, barH);
            ctx.fill();
        }

        // Borrowed bar (stacked, darker)
        if (borrow > 0) {
            const availW  = (avail / max) * cW;
            const borrowW = (borrow / max) * cW;
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.4;
            ctx.beginPath();
            ctx.roundRect
                ? ctx.roundRect(pL + availW, y, borrowW, barH, 3)
                : ctx.rect(pL + availW, y, borrowW, barH);
            ctx.fill();
            ctx.globalAlpha = 1;
        }

        // Total count label (right of bar)
        const totalW = (total / max) * cW;
        ctx.fillStyle = '#1e293b'; ctx.font = 'bold 11px Arial'; ctx.textAlign = 'left';
        ctx.fillText(total + ' book' + (total !== 1 ? 's' : ''), pL + totalW + 6, y + barH / 2 + 4);
    });

    // Legend (top right)
    const lx = W - pR - 140;
    ctx.fillStyle = '#2563eb'; ctx.fillRect(lx, 8, 10, 10);
    ctx.fillStyle = '#334155'; ctx.font = '10px Arial'; ctx.textAlign = 'left';
    ctx.fillText('Available', lx + 14, 17);
    ctx.fillStyle = 'rgba(80,80,80,0.4)'; ctx.fillRect(lx + 75, 8, 10, 10);
    ctx.fillStyle = '#334155'; ctx.fillText('Borrowed', lx + 89, 17);
}

// ── Shared bar chart helper ──────────────────────────────────────────────────
function drawBarChart(ctx, W, H, labels, counts, color, ylabel) {
    const pL = 38, pR = 15, pT = 24, pB = 28;
    const cW = W - pL - pR, cH = H - pT - pB;
    const max = Math.max(...counts, 1);

    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
        const y = pT + (cH / 4) * i;
        ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(pL + cW, y); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.font = '10px Arial'; ctx.textAlign = 'right';
        ctx.fillText(Math.round(max - (max / 4) * i), pL - 4, y + 4);
    }

    const bw = (cW / labels.length) * 0.55;
    labels.forEach((m, i) => {
        const x  = pL + (cW / labels.length) * i + (cW / labels.length) * 0.22;
        const bh = (counts[i] / max) * cH;
        const y  = pT + cH - bh;
        ctx.fillStyle = counts[i] > 0 ? color : '#e2e8f0';
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = '#334155'; ctx.font = '10px Arial'; ctx.textAlign = 'center';
        ctx.fillText(m, x + bw / 2, H - 6);
        if (counts[i] > 0) { ctx.fillStyle = '#fff'; ctx.font = 'bold 10px Arial'; ctx.fillText(counts[i], x + bw / 2, y + 13); }
    });
}


// ===================================
// UTILITIES
// ===================================

function getOverdueTransactions() {
    const today = new Date(); today.setHours(0,0,0,0);
    return libraryData.transactions.filter(t => {
        if (t.returned) return false;
        const d = new Date(t.dueDate); d.setHours(0,0,0,0);
        return d < today;
    });
}

function calculateDaysLeft(dueDate) {
    const today = new Date(); today.setHours(0,0,0,0);
    const d = new Date(dueDate); d.setHours(0,0,0,0);
    return Math.ceil((d - today) / 86400000);
}

function formatDate(s) {
    if (!s) return '—';
    return new Date(s).toLocaleDateString('en-US', { year:'numeric', month:'short', day:'numeric' });
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
}

function showToast(msg, type) {
    type = type || 'success';
    const t = document.getElementById('toast');
    t.textContent = msg; t.className = 'toast show ' + type;
    setTimeout(() => t.classList.remove('show'), 3500);
}

window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) e.target.classList.remove('active');
});

// ===================================
// CLEAR LIBRARY
// Resets all library data to start fresh
// ===================================

function clearLibrary() {
    // Step 0: Block if any books are currently borrowed
    const unreturned = libraryData.transactions.filter(t => !t.returned);
    if (unreturned.length > 0) {
        const borrowerNames = [...new Set(unreturned.map(t => {
            const m = libraryData.members.find(x => x.id === t.memberId);
            return m ? m.name : 'Unknown';
        }))].join(', ');
        showToast(
            '\u274c Cannot clear library! ' + unreturned.length +
            ' book(s) still unreturned by: ' + borrowerNames,
            'error'
        );
        return;
    }

    // Step 1: Confirm with strong warning
    const confirm1 = confirm(
        '⚠️ WARNING: CLEAR ENTIRE LIBRARY?\n\n' +
        'This will permanently delete:\n' +
        '• All books\n' +
        '• All members\n' +
        '• All borrow/return transactions\n\n' +
        'This action CANNOT be undone!\n\nClick OK only if you are sure.'
    );
    if (!confirm1) return;

    // Step 2: Second confirmation - type CONFIRM
    const typed = window.prompt('Type CONFIRM (in capitals) to proceed with clearing all library data:');
    if (typed !== 'CONFIRM') {
        showToast('❌ Clear cancelled. You must type CONFIRM exactly.', 'error');
        return;
    }

    // Clear all data
    libraryData = { books: [], members: [], transactions: [] };
    saveData();
    updateDashboard();
    loadBooks();
    loadMembers();
    showToast('✅ Library has been cleared. You can now start fresh!', 'success');
}

// ===================================
// SUPPORT PAGE — TAB SWITCHER
// ===================================
function showSupportTab(tabId, btn) {
    document.querySelectorAll('.support-subtab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.support-tab').forEach(b => b.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    btn.classList.add('active');
}
