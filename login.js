// ===================================
// USER CREDENTIALS & ROLES
// ===================================

const defaultUsers = {
    headteacher: {
        username: 'headteacher',
        password: 'head123',
        role: 'headteacher',
        fullName: 'GAHIMA Saulo',
        permissions: {
            viewDashboard: true, viewBooks: true, addBooks: true, editBooks: true,
            deleteBooks: true, viewMembers: true, addMembers: true, editMembers: true,
            deleteMembers: true, borrowBooks: false, returnBooks: false,
            viewReports: true, exportReports: true, viewFinancials: true
        }
    },
    librarian: {
        username: 'librarian',
        password: 'lib123',
        role: 'librarian',
        fullName: 'UWASE Clarisse',
        permissions: {
            viewDashboard: true, viewBooks: true, addBooks: true, editBooks: true,
            deleteBooks: true, viewMembers: true, addMembers: true, editMembers: true,
            deleteMembers: true, borrowBooks: true, returnBooks: true,
            viewReports: true, exportReports: true, viewFinancials: false
        }
    },
    dos: {
        username: 'dos',
        password: 'dos123',
        role: 'dos',
        fullName: 'UWANYIRIGIRA Gerardine',
        permissions: {
            viewDashboard: true, viewBooks: true, addBooks: false, editBooks: false,
            deleteBooks: false, viewMembers: true, addMembers: false, editMembers: false,
            deleteMembers: false, borrowBooks: false, returnBooks: false,
            viewReports: true, exportReports: true, viewFinancials: false
        }
    },
    accountant: {
        username: 'accountant',
        password: 'acc123',
        role: 'accountant',
        fullName: 'UWAMARIYA Esperance',
        permissions: {
            viewDashboard: true, viewBooks: true, addBooks: false, editBooks: false,
            deleteBooks: false, viewMembers: true, addMembers: false, editMembers: false,
            deleteMembers: false, borrowBooks: false, returnBooks: false,
            viewReports: true, exportReports: true, viewFinancials: true
        }
    }
};

// ===================================
// HIDDEN SYSTEM ADMIN ACCOUNT
// Separate from all school roles
// ===================================
function getSystemAdmin() {
    const saved = localStorage.getItem('librarySystemAdmin');
    if (saved) return JSON.parse(saved);
    return { username: 'admin', password: 'admin@kibenga2024', fullName: 'System Administrator' };
}

// Load saved credentials from localStorage or fall back to defaults
function loadUsers() {
    const saved = localStorage.getItem('librarySystemUsers');
    if (saved) {
        const savedUsers = JSON.parse(saved);
        // Merge: keep permissions from defaultUsers, allow username/password/fullName overrides
        const merged = {};
        for (const role in defaultUsers) {
            const savedEntry = Object.values(savedUsers).find(u => u.role === role);
            if (savedEntry) {
                merged[savedEntry.username] = {
                    ...defaultUsers[role],
                    username: savedEntry.username,
                    password: savedEntry.password,
                    fullName: savedEntry.fullName
                };
            } else {
                merged[defaultUsers[role].username] = defaultUsers[role];
            }
        }
        return merged;
    }
    return defaultUsers;
}

let users = loadUsers();

// ===================================
// LOGIN FORM HANDLING
// ===================================

document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.toLowerCase().trim();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    // Validate credentials
    if (users[username] && users[username].password === password) {
        // Store user session
        const userSession = {
            username: users[username].username,
            role: users[username].role,
            fullName: users[username].fullName,
            permissions: users[username].permissions,
            loginTime: new Date().toISOString()
        };
        
        // Save to sessionStorage (or localStorage if remember me is checked)
        if (rememberMe) {
            localStorage.setItem('libraryUserSession', JSON.stringify(userSession));
        } else {
            sessionStorage.setItem('libraryUserSession', JSON.stringify(userSession));
        }
        
        // Show success message
        showToast('Login successful! Redirecting...', 'success');
        
        // Redirect to dashboard after 1 second
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
        
    } else {
        // Show error message
        showToast('Invalid username or password!', 'error');
        
        // Shake the form
        const form = document.getElementById('loginForm');
        form.style.animation = 'shake 0.5s';
        setTimeout(() => {
            form.style.animation = '';
        }, 500);
    }
});

// ===================================
// TOGGLE PASSWORD VISIBILITY
// ===================================

function togglePassword() {
    const passwordInput = document.getElementById('password');
    const toggleIcon = document.getElementById('toggleIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        toggleIcon.classList.remove('fa-eye');
        toggleIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        toggleIcon.classList.remove('fa-eye-slash');
        toggleIcon.classList.add('fa-eye');
    }
}

// ===================================
// TOAST NOTIFICATION
// ===================================

function showToast(message, type = 'success') {
    const toast = document.getElementById('loginToast');
    toast.textContent = message;
    toast.className = 'toast show ' + type;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

// ===================================
// SHAKE ANIMATION
// ===================================

const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
        20%, 40%, 60%, 80% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// ===================================
// CHECK IF ALREADY LOGGED IN
// ===================================

window.addEventListener('DOMContentLoaded', function() {
    const session = sessionStorage.getItem('libraryUserSession') || 
                   localStorage.getItem('libraryUserSession');
    
    if (session) {
        // User is already logged in, redirect to dashboard
        window.location.href = 'index.html';
    }
});
// ===================================
// PASSWORD RECOVERY (Improvement #7)
// ===================================

function showRecovery() {
    const modal = document.getElementById('recoveryModal');
    modal.style.display = 'flex';
    document.getElementById('recoveryUsername').value = '';
    document.getElementById('recoveryResult').innerHTML = '';
}

function hideRecovery() {
    document.getElementById('recoveryModal').style.display = 'none';
}

function doRecovery() {
    const username = document.getElementById('recoveryUsername').value.toLowerCase().trim();
    const result   = document.getElementById('recoveryResult');

    if (!username) {
        result.innerHTML = '<div style="color:#ef4444;font-size:0.85rem;padding:0.5rem;background:#fef2f2;border-radius:0.4rem;">⚠️ Please enter your username.</div>';
        return;
    }

    if (users[username]) {
        // Mask password: show first 2 chars + stars
        const pwd = users[username].password;
        const masked = pwd.substring(0, 2) + '*'.repeat(pwd.length - 2);
        result.innerHTML = '<div style="color:#10b981;font-size:0.9rem;padding:0.75rem;background:#f0fdf4;border-radius:0.4rem;border:1px solid #bbf7d0;">' +
            '<strong>Account found!</strong><br>' +
            'Role: <strong>' + users[username].role.toUpperCase() + '</strong><br>' +
            'Password hint: <code style="background:#e2e8f0;padding:0.15rem 0.4rem;border-radius:0.25rem;">' + masked + '</code><br>' +
            '<small style="color:#64748b;">If you still cannot login, contact: <strong>0790668525</strong> or <a href="mailto:emhab2017@gmail.com">emhab2017@gmail.com</a></small>' +
            '</div>';
    } else {
        result.innerHTML = '<div style="color:#ef4444;font-size:0.85rem;padding:0.5rem;background:#fef2f2;border-radius:0.4rem;">❌ No account found with username "<strong>' + username + '</strong>". Contact the Administrator.</div>';
    }
}

// Close recovery modal on background click
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('recoveryModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) hideRecovery();
        });
    }
});

// ===================================
// LOGIN AS ROLE (Quick Login)
// ===================================

function loginAs(role) {
    users = loadUsers();
    const user = Object.values(users).find(u => u.role === role);
    if (!user) return;

    // Fill in the username field only — password must be typed for security
    document.getElementById('username').value = user.username;
    document.getElementById('password').value = '';
    document.getElementById('password').focus();

    showToast(`Logging in as ${role.toUpperCase()} — please enter your password`, 'info');
}

// ===================================
// SETTINGS MODAL
// ===================================

function openSettings() {
    const modal = document.getElementById('settingsModal');
    modal.style.display = 'flex';
    // Reset to auth section
    document.getElementById('settingsAuthSection').style.display = 'block';
    document.getElementById('settingsPanel').style.display = 'none';
    document.getElementById('settingsAdminUser').value = '';
    document.getElementById('settingsAdminPass').value = '';
    document.getElementById('settingsAuthError').style.display = 'none';
}

function closeSettings() {
    document.getElementById('settingsModal').style.display = 'none';
}

function verifySettingsAdmin() {
    const enteredUser = document.getElementById('settingsAdminUser').value.trim().toLowerCase();
    const enteredPass = document.getElementById('settingsAdminPass').value;
    const errEl = document.getElementById('settingsAuthError');

    // Use the separate hidden system admin account
    const admin = getSystemAdmin();
    if (enteredUser === admin.username && enteredPass === admin.password) {
        document.getElementById('settingsAuthSection').style.display = 'none';
        document.getElementById('settingsPanel').style.display = 'block';
        renderUserSettings();
    } else {
        errEl.textContent = '❌ Invalid credentials. Contact the System Administrator.';
        errEl.style.display = 'block';
    }
}

function renderUserSettings() {
    users = loadUsers();
    const roles = ['headteacher', 'librarian', 'dos', 'accountant'];
    const roleIcons = {
        headteacher: 'fa-chalkboard-teacher',
        librarian: 'fa-book',
        dos: 'fa-user-tie',
        accountant: 'fa-calculator'
    };
    const roleColors = {
        headteacher: '#7c3aed',
        librarian: '#2563eb',
        dos: '#0891b2',
        accountant: '#059669'
    };

    let html = '';
    for (const role of roles) {
        const user = Object.values(users).find(u => u.role === role) || defaultUsers[role];
        html += `
        <div style="border:2px solid #e2e8f0;border-radius:0.75rem;padding:1.25rem;margin-bottom:1rem;">
            <div style="display:flex;align-items:center;gap:0.6rem;margin-bottom:1rem;">
                <div style="width:36px;height:36px;border-radius:50%;background:${roleColors[role]};display:flex;align-items:center;justify-content:center;color:#fff;">
                    <i class="fas ${roleIcons[role]}" style="font-size:0.9rem;"></i>
                </div>
                <strong style="color:#1e293b;font-size:1rem;">${role.toUpperCase()}</strong>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.75rem;">
                <div>
                    <label style="font-size:0.78rem;font-weight:600;color:#64748b;display:block;margin-bottom:0.3rem;">Full Name</label>
                    <input type="text" id="set_fullname_${role}" value="${user.fullName}"
                        style="width:100%;padding:0.6rem;border:2px solid #e2e8f0;border-radius:0.4rem;font-size:0.85rem;box-sizing:border-box;">
                </div>
                <div>
                    <label style="font-size:0.78rem;font-weight:600;color:#64748b;display:block;margin-bottom:0.3rem;">Username</label>
                    <input type="text" id="set_username_${role}" value="${user.username}"
                        style="width:100%;padding:0.6rem;border:2px solid #e2e8f0;border-radius:0.4rem;font-size:0.85rem;box-sizing:border-box;">
                </div>
                <div>
                    <label style="font-size:0.78rem;font-weight:600;color:#64748b;display:block;margin-bottom:0.3rem;">Password</label>
                    <input type="text" id="set_password_${role}" value="${user.password}"
                        style="width:100%;padding:0.6rem;border:2px solid #e2e8f0;border-radius:0.4rem;font-size:0.85rem;box-sizing:border-box;">
                </div>
            </div>
        </div>`;
    }
    document.getElementById('userSettingsList').innerHTML = html;

    // Fill admin credentials
    const adminData = getSystemAdmin();
    document.getElementById('set_admin_username').value = adminData.username;
    document.getElementById('set_admin_password').value = adminData.password;
}

function saveAllSettings() {
    const roles = ['headteacher', 'librarian', 'dos', 'accountant'];
    const updatedUsers = {};

    for (const role of roles) {
        const fullName = document.getElementById(`set_fullname_${role}`).value.trim();
        const username = document.getElementById(`set_username_${role}`).value.trim().toLowerCase();
        const password = document.getElementById(`set_password_${role}`).value.trim();

        if (!fullName || !username || !password) {
            showToast(`⚠️ All fields are required for ${role.toUpperCase()}`, 'error');
            return;
        }

        // Check for duplicate usernames across roles
        const others = roles.filter(r => r !== role);
        for (const other of others) {
            const otherUsername = document.getElementById(`set_username_${other}`)?.value.trim().toLowerCase();
            if (otherUsername === username) {
                showToast(`❌ Username "${username}" is already used for ${other.toUpperCase()}`, 'error');
                return;
            }
        }

        updatedUsers[role] = { role, fullName, username, password };
    }

    // Save admin credentials
    const newAdminUsername = document.getElementById('set_admin_username').value.trim().toLowerCase();
    const newAdminPassword = document.getElementById('set_admin_password').value.trim();
    if (!newAdminUsername || !newAdminPassword) {
        showToast('⚠️ Admin username and password cannot be empty', 'error');
        return;
    }
    localStorage.setItem('librarySystemAdmin', JSON.stringify({
        username: newAdminUsername,
        password: newAdminPassword,
        fullName: 'System Administrator'
    }));

    localStorage.setItem('librarySystemUsers', JSON.stringify(updatedUsers));
    users = loadUsers();
    showToast('✅ All user settings saved successfully!', 'success');
    setTimeout(() => closeSettings(), 1500);
}

// Close settings modal on background click
document.addEventListener('DOMContentLoaded', function() {
    const modal = document.getElementById('settingsModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) closeSettings();
        });
    }
});

