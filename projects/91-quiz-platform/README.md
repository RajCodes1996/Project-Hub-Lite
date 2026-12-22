# 91 · Quiz Platform
**Skills:** arrays and objects as data, shuffling, timers, scoring logic, state between screens, localStorage leaderboard.
**Level:** Games · **Files:** `index.html`, `style.css`, `app.js`, `questions.js`

## What is it?
A quiz game with 60 questions in 6 topics (HTML, CSS, JavaScript, Python, AI & ML, Web & Internet). You choose a topic, answer against a timer, earn points for speed and streaks, review every answer at the end, and compete on a local leaderboard.

## How it is helpful
- **Learn while playing:** every question has a short explanation, shown right after you answer.
- **Find your weak spots:** the review screen lists what you got wrong, with the correct answer.
- **Motivation:** points, speed bonus, streak bonus, medals, a best score for each topic and a leaderboard.
- **Easy to grow:** to add questions you only edit `questions.js`. The app code does not change. This is how real quiz and exam apps are built.
- **Real-world skill:** the same ideas (a data file, a state machine, scoring) run learning apps and online tests.

## How it works
1. **Data is separate from code:** `questions.js` holds all questions as objects: `{c: category, q: question, o: [4 options], a: index of the right option, e: explanation}`.
2. **Starting a quiz:** the app takes the questions of the chosen topic, **shuffles** them (Fisher–Yates), keeps the first N, and also shuffles each question's options. After shuffling, each option remembers whether it is the right one (`{t: text, ok: true/false}`), so the check stays simple.
3. **Timer:** `performance.now()` gives the real time and a deadline is set for each question. A 100 ms interval only updates the bar. When the tab is hidden, the deadline is moved forward by the hidden time, so switching tabs does not cost you.
4. **Scoring:** a correct answer gives **100 base points**, plus a **speed bonus** of up to 50 (the share of time left), plus a **streak bonus** of 10 for each correct answer in a row after the first (maximum 50). A wrong answer or a timeout gives 0 and resets the streak.
5. **50/50 lifeline:** once per quiz, two wrong options are removed. That question gives half the base points.
6. **Screens:** one `view()` function shows the right section (home, quiz, result, board) and hides the others.
7. **Feedback:** the right option turns green and your wrong choice turns red. A box then shows the points breakdown and the explanation. Keys 1–4 answer and Enter goes on.
8. **Result and review:** it counts correct answers, accuracy, best streak and average time, gives a medal, and lists each question with your answer and the correct one. A checkbox filters "wrong only".
9. **Leaderboard:** scores are saved in `localStorage`, sorted from high to low, and the top 10 can be filtered by topic. The best score per topic and quiz length is shown on the topic cards.
10. **Safe output:** all text is added with `textContent`, so a question like `<h1>` is shown as text.

## Build it in 5 steps
1. **Data and screens:** write `questions.js`, then the home screen with topic cards.
2. **The quiz loop:** show a question, check the answer, show feedback, go to the next one.
3. **Timer and scoring:** the countdown bar, time-out, speed and streak bonus.
4. **Result and review:** the summary, medal and the list of answers.
5. **Extras:** 50/50, leaderboard, settings, keyboard keys.

## Challenges
- Add a new topic (for example "Git") with 10 questions
- A "daily challenge" that uses the date to pick the same 5 questions for everyone
- Add a hint button that costs 20 points
- Load questions from your own JSON file with `fetch()`
