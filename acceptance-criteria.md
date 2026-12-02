# Acceptance Criteria
<!--
Acceptance criteria tell you when a user story is DONE. Each one must be testable: pass or fail.
Write 2–3 criteria for every user story using this format:

Given [a situation], when [the user does something], then [this should happen].

Tips:
- Number them under their story: AC1.1 and AC1.2 belong to US1.
- Describe what the user SEES, not how the code works.
- Include at least one "what if it goes wrong" case per story (empty input, no results).
- Avoid vague words like "fast," "nice," or "easy." Could a classmate test it and agree it passed?

Example:
## US1: View today's menu
- AC1.1: Given I open the App page, when it loads, then I see each dish with its name, photo and price.
- AC1.2: Given no dishes are added yet, when I open the menu, then I see "No dishes today yet."

AC - Acceptance Criteria
-->

# Acceptance Criteria

### Feature: Ask a Question

## US1: Submit a question with a title and category
- AC1.1: Given I am on the Ask a Question form, when I enter a question title, select a category, and click Submit Question, then my question appears at the top of the Question Feed with its title, category, and "0 answers".
- AC1.2: Given I leave the question title blank, when I click Submit Question, then I see an error message saying "Please enter a question title" and no question is added.

## US2: Add detailed notes to a question
- AC2.1: Given I am filling out the Ask a Question form, when I type extra explanation into the details box and click Submit Question, then my detailed notes appear inside my question card in the feed.
- AC2.2: Given I leave the details box blank while entering a valid title, when I click Submit Question, then the question still posts cleanly without broken text or "undefined".

## US3: Delete a posted question
- AC3.1: Given a question card is displayed in the Question Feed, when I click its Delete button, then that question is removed from the feed and stays deleted after refreshing the page.
- AC3.2: Given I delete the last remaining question in the feed, when the feed updates, then I see a message saying "No questions posted yet."

---

### Feature: Question Feed & Search

## US4: View a list of recent questions with categories
- AC4.1: Given questions have been posted, when I open or refresh the app page, then I see all saved questions listed from newest to oldest with their titles and categories.
- AC4.2: Given no questions have been saved yet, when I open the app page, then I see "No questions posted yet."

## US5: Search questions by keyword
- AC5.1: Given there are questions in the feed, when I type a keyword into the search bar, then only questions containing that keyword in their title or details remain visible.
- AC5.2: Given I type a keyword that does not match any question, when the feed filters, then I see "No matching questions found."

## US6: Filter questions by category
- AC6.1: Given there are questions across multiple categories, when I select a specific category filter (such as Science or Technology), then only questions belonging to that category are shown.
- AC6.2: Given I have a category filter selected, when I switch back to "All Categories", then all posted questions appear again.

---

### Feature: Answer Section

## US7: Post an answer to a question
- AC7.1: Given I am viewing a question's answer section, when I type a reply into the answer input and click Post Answer, then my answer appears under that question.
- AC7.2: Given I leave the answer input blank, when I click Post Answer, then I see a warning saying "Please enter an answer" and no blank reply is added.

## US8: Read all posted answers under a question
- AC8.1: Given a question has multiple answers, when I view that question's answer section, then I see every posted answer listed in order.
- AC8.2: Given a question has no answers yet, when I view its answer section, then I see "No answers yet. Be the first to reply!"

## US9: See the total answer count on each question card
- AC9.1: Given a question has 0 answers, when I look at its card in the feed, then it displays "0 answers".
- AC9.2: Given a new answer is posted to a question, when the feed updates, then that question card's count increases by 1 (for example, "1 answer" or "2 answers").