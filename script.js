// 1. DOM Element References
const questionForm = document.getElementById("question-form");
const titleInput = document.getElementById("question-title");
const detailsInput = document.getElementById("question-details");
const categorySelect = document.getElementById("question-category");
const errorMessage = document.getElementById("error-message");
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const questionFeed = document.getElementById("question-feed");

// 2. Application State
let questions = JSON.parse(localStorage.getItem("askly_questions")) || [];

// 3. Storage & Data Helpers
function saveQuestions() {
  localStorage.setItem("askly_questions", JSON.stringify(questions));
}

function deleteQuestion(id) {
  questions = questions.filter(function (q) {
    return q.id !== id;
  });
  saveQuestions();
  renderQuestions();
}

function addAnswer(questionId, answerText) {
  const targetQuestion = questions.find(function (q) {
    return q.id === questionId;
  });
  if (!targetQuestion) return;

  targetQuestion.answers.push(answerText);
  saveQuestions();
  renderQuestions();
}

// 4. Event Listeners
questionForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = titleInput.value.trim();
  const details = detailsInput.value.trim();

  if (title === "") {
    errorMessage.textContent = "Please enter a question title";
    return;
  }

  errorMessage.textContent = "";
  const newQuestion = {
    id: Date.now(),
    title: title,
    details: details,
    category: categorySelect.value,
    answers: [],
  };

  questions.unshift(newQuestion);
  saveQuestions();
  questionForm.reset();
  renderQuestions();
});

searchInput.addEventListener("input", function () {
  renderQuestions();
});

categoryFilter.addEventListener("change", function () {
  renderQuestions();
});

// 5. Feed Rendering
function renderQuestions() {
  questionFeed.innerHTML = "";

  if (questions.length === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.className = "empty-message";
    emptyEl.textContent = "No questions posted yet.";
    questionFeed.appendChild(emptyEl);
    return;
  }

  const query = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;

  const filteredQuestions = questions.filter(function (q) {
    const titleMatch = q.title.toLowerCase().includes(query);
    const detailsMatch = (q.details || "").toLowerCase().includes(query);
    const keywordMatch = titleMatch || detailsMatch;

    const categoryMatch =
      selectedCategory === "All" || q.category === selectedCategory;

    return keywordMatch && categoryMatch;
  });

  if (filteredQuestions.length === 0) {
    const noMatchEl = document.createElement("p");
    noMatchEl.className = "empty-message";
    noMatchEl.textContent = "No matching questions found.";
    questionFeed.appendChild(noMatchEl);
    return;
  }

  filteredQuestions.forEach(function (q) {
    const card = document.createElement("article");
    card.className = "question-card";

    const titleEl = document.createElement("h3");
    titleEl.textContent = q.title;
    card.appendChild(titleEl);

    if (q.details) {
      const detailsEl = document.createElement("p");
      detailsEl.className = "question-details";
      detailsEl.textContent = q.details;
      card.appendChild(detailsEl);
    }

    const metaEl = document.createElement("p");

    const badgeEl = document.createElement("span");
    badgeEl.className = "category-badge";
    badgeEl.textContent = q.category || "General";

    const answerLabel = q.answers.length === 1 ? "answer" : "answers";
    const countText = document.createTextNode(
      `• ${q.answers.length} ${answerLabel}`,
    );
    metaEl.append(badgeEl, countText);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      deleteQuestion(q.id);
    });

    const answersSection = document.createElement("div");
    answersSection.className = "answers-section";

    const answersHeading = document.createElement("h4");
    answersHeading.className = "answers-heading";
    answersHeading.textContent = `Answers (${q.answers.length})`;
    answersSection.appendChild(answersHeading);

    if (q.answers.length === 0) {
      const noAnswersEl = document.createElement("p");
      noAnswersEl.className = "empty-message";
      noAnswersEl.textContent = "No answers yet. Be the first to reply!";
      answersSection.appendChild(noAnswersEl);
    } else {
      q.answers.forEach(function (answerText) {
        const answerEl = document.createElement("p");
        answerEl.className = "answer-item";
        answerEl.textContent = answerText;
        answersSection.appendChild(answerEl);
      });
    }

    const answerForm = document.createElement("form");
    answerForm.className = "answer-form";

    const answerInput = document.createElement("input");
    answerInput.type = "text";
    answerInput.className = "answer-input";
    answerInput.placeholder = "Write a helpful answer...";
    answerInput.setAttribute("aria-label", "Answer for " + q.title);

    const answerError = document.createElement("p");
    answerError.className = "error-text";
    answerError.setAttribute("role", "alert");

    const postBtn = document.createElement("button");
    postBtn.type = "submit";
    postBtn.className = "post-answer-btn";
    postBtn.textContent = "Post Answer";

    answerForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const trimmedAnswer = answerInput.value.trim();

      if (trimmedAnswer === "") {
        answerError.textContent = "Please enter an answer";
        return;
      }

      answerError.textContent = "";
      addAnswer(q.id, trimmedAnswer);
    });

    answerForm.append(answerInput, answerError, postBtn);
    answersSection.appendChild(answerForm);

    card.append(metaEl, deleteBtn, answersSection);
    questionFeed.appendChild(card);
  });
}

// 6. Initial Render
renderQuestions();
