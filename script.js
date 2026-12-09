// ======================
// DOM Elements
// ======================
const questionForm = document.getElementById("question-form");
const titleInput = document.getElementById("question-title");
const detailsInput = document.getElementById("question-details");
const categorySelect = document.getElementById("question-category");
const errorMessage = document.getElementById("error-message");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const questionFeed = document.getElementById("question-feed");

const authArea = document.getElementById("auth-area");
const authModal = document.getElementById("auth-modal");
const closeModalBtn = document.getElementById("close-modal");
const loginView = document.getElementById("login-view");
const registerView = document.getElementById("register-view");
const showRegisterLink = document.getElementById("show-register");
const showLoginLink = document.getElementById("show-login");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

const profileSection = document.getElementById("profile-section");
const profileUsername = document.getElementById("profile-username");
const profileDisplayName = document.getElementById("profile-display-name");
const profileRole = document.getElementById("profile-role");
const profileQuestionsCount = document.getElementById("profile-questions-count");
const profileAvatar = document.getElementById("profile-avatar");
const logoutBtn = document.getElementById("logout-btn");
const askLoginPrompt = document.getElementById("ask-login-prompt");

// ======================
// State
// ======================
let questions = JSON.parse(localStorage.getItem("askly_questions")) || [];
let users = JSON.parse(localStorage.getItem("askly_users")) || [];
let currentUser = JSON.parse(localStorage.getItem("askly_currentUser")) || null;

// Ensure every question has an answers array
questions = questions.map(q => {
  if (!Array.isArray(q.answers)) q.answers = [];
  return q;
});

// ======================
// Storage Helpers
// ======================
function saveQuestions() {
  localStorage.setItem("askly_questions", JSON.stringify(questions));
}
function saveUsers() {
  localStorage.setItem("askly_users", JSON.stringify(users));
}
function saveCurrentUser() {
  if (currentUser) {
    localStorage.setItem("askly_currentUser", JSON.stringify(currentUser));
  } else {
    localStorage.removeItem("askly_currentUser");
  }
}

// ======================
// Auth UI
// ======================
function openAuthModal(showRegister = false) {
  authModal.classList.remove("hidden");
  if (showRegister) {
    loginView.classList.add("hidden");
    registerView.classList.remove("hidden");
  } else {
    registerView.classList.add("hidden");
    loginView.classList.remove("hidden");
  }
  loginError.textContent = "";
  registerError.textContent = "";
}

function closeAuthModal() {
  authModal.classList.add("hidden");
  loginForm.reset();
  registerForm.reset();
  // Reset role radio to student
  const studentRadio = document.querySelector('input[name="role"][value="student"]');
  if (studentRadio) studentRadio.checked = true;
}

function updateAuthUI() {
  authArea.innerHTML = "";

  if (currentUser) {
    const initial = (currentUser.displayName || currentUser.username).charAt(0).toUpperCase();
    const roleClass = currentUser.role === "teacher" ? "teacher" : "student";
    const roleLabel = currentUser.role === "teacher" ? "Teacher" : "Student";

    authArea.innerHTML = `
      <div class="user-info">
        <div class="user-meta">
          <strong>${escapeHtml(currentUser.displayName || currentUser.username)}</strong>
          <span class="author-role ${roleClass}">${roleLabel}</span>
        </div>
        <div class="avatar-sm">${initial}</div>
        <button id="profile-btn" class="auth-btn secondary">Profile</button>
      </div>
    `;

    document.getElementById("profile-btn").addEventListener("click", () => {
      profileSection.classList.toggle("hidden");
      updateProfileSection();
    });

    updateProfileSection();
    askLoginPrompt.classList.add("hidden");
    questionForm.classList.remove("hidden");
  } else {
    authArea.innerHTML = `<button id="login-btn" class="auth-btn">Log In</button>`;
    document.getElementById("login-btn").addEventListener("click", () => openAuthModal(false));

    profileSection.classList.add("hidden");
    askLoginPrompt.classList.remove("hidden");
    questionForm.classList.add("hidden");
  }
}

function updateProfileSection() {
  if (!currentUser) return;

  const name = currentUser.displayName || currentUser.username;
  profileDisplayName.textContent = name;
  profileUsername.textContent = currentUser.username;
  profileAvatar.textContent = name.charAt(0).toUpperCase();

  const role = currentUser.role || "student";
  profileRole.textContent = role.charAt(0).toUpperCase() + role.slice(1);
  profileRole.className = "role-badge " + role;

  const count = questions.filter(q => q.author === currentUser.username).length;
  profileQuestionsCount.textContent = count;
}

// ======================
// Auth Events
// ======================
closeModalBtn.addEventListener("click", closeAuthModal);
authModal.addEventListener("click", e => {
  if (e.target === authModal) closeAuthModal();
});

showRegisterLink.addEventListener("click", e => {
  e.preventDefault();
  loginView.classList.add("hidden");
  registerView.classList.remove("hidden");
  loginError.textContent = "";
  registerError.textContent = "";
});

showLoginLink.addEventListener("click", e => {
  e.preventDefault();
  registerView.classList.add("hidden");
  loginView.classList.remove("hidden");
  loginError.textContent = "";
  registerError.textContent = "";
});

// Register
registerForm.addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("reg-username").value.trim().toLowerCase();
  const password = document.getElementById("reg-password").value;
  const displayName = document.getElementById("reg-display").value.trim();
  const role = document.querySelector('input[name="role"]:checked').value;

  if (!username) {
    registerError.textContent = "Username is required";
    return;
  }
  if (users.some(u => u.username === username)) {
    registerError.textContent = "Username already taken";
    return;
  }
  if (password.length < 4) {
    registerError.textContent = "Password must be at least 4 characters";
    return;
  }

  const newUser = {
    username,
    password, // Note: plain text for demo only – never do this in production
    displayName: displayName || username,
    role
  };

  users.push(newUser);
  saveUsers();

  currentUser = {
    username: newUser.username,
    displayName: newUser.displayName,
    role: newUser.role
  };
  saveCurrentUser();

  closeAuthModal();
  updateAuthUI();
  renderQuestions();
});

// Login
loginForm.addEventListener("submit", e => {
  e.preventDefault();
  const username = document.getElementById("login-username").value.trim().toLowerCase();
  const password = document.getElementById("login-password").value;

  const user = users.find(u => u.username === username && u.password === password);
  if (!user) {
    loginError.textContent = "Invalid username or password";
    return;
  }

  currentUser = {
    username: user.username,
    displayName: user.displayName,
    role: user.role || "student"
  };
  saveCurrentUser();

  closeAuthModal();
  updateAuthUI();
  renderQuestions();
});

// Logout
logoutBtn.addEventListener("click", () => {
  currentUser = null;
  saveCurrentUser();
  updateAuthUI();
  renderQuestions();
});

// Open login (delegated)
document.addEventListener("click", e => {
  if (e.target.classList.contains("open-login")) {
    e.preventDefault();
    openAuthModal(false);
  }
});

// ======================
// Questions Logic
// ======================
function deleteQuestion(id) {
  questions = questions.filter(q => q.id !== id);
  saveQuestions();
  renderQuestions();
  updateProfileSection();
}

function addAnswer(questionId, text, isAnonymous = false) {
  const question = questions.find(q => q.id === questionId);
  if (!question || !currentUser) return;

  question.answers.push({
    text,
    author: currentUser.username,          // keep real author for ownership
    displayName: isAnonymous ? "Anonymous" : currentUser.displayName,
    role: isAnonymous ? "anonymous" : currentUser.role,
    isAnonymous: isAnonymous,
    createdAt: new Date().toISOString()
  });

  saveQuestions();
  renderQuestions();
}

questionForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!currentUser) return;

  const title = titleInput.value.trim();
  const details = detailsInput.value.trim();
  const isAnonymous = document.getElementById("question-anonymous").checked;

  if (!title) {
    errorMessage.textContent = "Please enter a question title";
    titleInput.focus();
    return;
  }

  errorMessage.textContent = "";

  questions.unshift({
    id: Date.now(),
    title,
    details,
    category: categorySelect.value,
    author: currentUser.username,                 // keep real author for ownership & delete
    displayName: isAnonymous ? "Anonymous" : currentUser.displayName,
    role: isAnonymous ? "anonymous" : currentUser.role,
    isAnonymous: isAnonymous,
    answers: [],
    createdAt: new Date().toISOString()
  });

  saveQuestions();
  questionForm.reset();
  // Reset checkbox explicitly
  document.getElementById("question-anonymous").checked = false;
  renderQuestions();
  updateProfileSection();
});

searchInput.addEventListener("input", renderQuestions);
categoryFilter.addEventListener("change", renderQuestions);

// Simple HTML escape to prevent XSS from user content
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ======================
// Render Questions
// ======================
function renderQuestions() {
  questionFeed.innerHTML = "";

  if (questions.length === 0) {
    questionFeed.innerHTML = `<p class="empty-message">No questions yet. Be the first to ask! 🚀</p>`;
    return;
  }

  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filtered = questions.filter(q => {
    const matchTitle = q.title.toLowerCase().includes(query);
    const matchDetails = (q.details || "").toLowerCase().includes(query);
    const matchCategory = selectedCategory === "All" || q.category === selectedCategory;
    return (matchTitle || matchDetails) && matchCategory;
  });

  if (filtered.length === 0) {
    questionFeed.innerHTML = `<p class="empty-message">No matching questions found.</p>`;
    return;
  }

  filtered.forEach(q => {
    const card = document.createElement("article");
    card.className = "question-card";

    const isAnonymousQ = q.isAnonymous || q.role === "anonymous" || q.displayName === "Anonymous";
    let roleClass, roleLabel;

    if (isAnonymousQ) {
      roleClass = "anonymous";
      roleLabel = "Anonymous";
    } else if ((q.role || "student") === "teacher") {
      roleClass = "teacher";
      roleLabel = "Teacher";
    } else {
      roleClass = "student";
      roleLabel = "Student";
    }

    card.innerHTML = `
      <h3>${escapeHtml(q.title)}</h3>
      ${q.details ? `<p class="question-details">${escapeHtml(q.details)}</p>` : ""}
      <div class="meta-line">
        <span class="category-badge">${escapeHtml(q.category)}</span>
        <span>by <span class="author">${escapeHtml(q.displayName || q.author)}</span>
        <span class="author-role ${roleClass}">${roleLabel}</span></span>
        <span>• ${q.answers.length} ${q.answers.length === 1 ? "answer" : "answers"}</span>
      </div>
    `;

    // Still allow the real author to delete even if posted as Anonymous
    if (currentUser && q.author === currentUser.username) {
      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.textContent = "Delete";
      delBtn.onclick = () => {
        if (confirm("Delete this question?")) deleteQuestion(q.id);
      };
      card.appendChild(delBtn);
    }

    // Answers
    const answersSection = document.createElement("div");
    answersSection.className = "answers-section";
    answersSection.innerHTML = `<div class="answers-heading">Answers (${q.answers.length})</div>`;

    if (q.answers.length === 0) {
      answersSection.innerHTML += `<p class="empty-message" style="padding:12px 0">No answers yet</p>`;
    } else {
      q.answers.forEach(ans => {
        const isAnonymousA = ans.isAnonymous || ans.role === "anonymous" || ans.displayName === "Anonymous";
        let ansRole, ansLabel;

        if (isAnonymousA) {
          ansRole = "anonymous";
          ansLabel = "Anonymous";
        } else if ((ans.role || "student") === "teacher") {
          ansRole = "teacher";
          ansLabel = "Teacher";
        } else {
          ansRole = "student";
          ansLabel = "Student";
        }

        const div = document.createElement("div");
        div.className = "answer-item";
        const answerText = typeof ans === "string" ? ans : (ans.text || "");
        div.innerHTML = `
          <div class="answer-author">
            ${escapeHtml(ans.displayName || ans.author || "Anonymous")}
            <span class="author-role ${ansRole}">${ansLabel}</span>
          </div>
          <div>${escapeHtml(answerText)}</div>
        `;
        answersSection.appendChild(div);
      });
    }

    if (currentUser) {
      const form = document.createElement("form");
      form.className = "answer-form";
      form.innerHTML = `
        <input type="text" class="answer-input" placeholder="Write a helpful answer...">
        <label class="checkbox-label" style="margin-top:8px;">
          <input type="checkbox" class="answer-anonymous">
          <span>Post as Anonymous</span>
        </label>
        <p class="error-text"></p>
        <button type="submit" class="btn btn-primary post-answer-btn">Post Answer</button>
      `;
      form.onsubmit = e => {
        e.preventDefault();
        const input = form.querySelector(".answer-input");
        const err = form.querySelector(".error-text");
        const isAnonymous = form.querySelector(".answer-anonymous").checked;
        const text = input.value.trim();
        if (!text) {
          err.textContent = "Please write an answer";
          return;
        }
        err.textContent = "";
        addAnswer(q.id, text, isAnonymous);
      };
      answersSection.appendChild(form);
    } else {
      const loginPrompt = document.createElement("div");
      loginPrompt.className = "login-prompt";
      loginPrompt.style.marginTop = "14px";
      loginPrompt.innerHTML = `
        <div class="prompt-content">
          <span>💬</span>
          <div>Please <a href="#" class="open-login">log in</a> to answer this question.</div>
        </div>
      `;
      answersSection.appendChild(loginPrompt);
    }

    card.appendChild(answersSection);
    questionFeed.appendChild(card);
  });
}

// ======================
// Initialize
// ======================
updateAuthUI();
renderQuestions();