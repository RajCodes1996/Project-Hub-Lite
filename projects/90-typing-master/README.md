# 90 · Typing Master
**Skills:** keyboard events, string comparison, timers, maths (WPM and accuracy), canvas charts, localStorage.
**Level:** Games · **Files:** `index.html`, `style.css`, `app.js`

## What is it?
A typing speed test. You type the text shown on screen while the app measures your speed (**WPM**, words per minute) and **accuracy**. At the end you get a chart of your speed, the keys you miss most, and a history of your progress.

## How it is helpful
- **A skill for life and for coding:** fast, accurate typing saves hours. The *Hard* level practises brackets, quotes, `=>` and `{}`, the symbols programmers type all day.
- **Know your real level:** the result shows a clear number, a rank (Beginner to Expert) and your best score for each test type.
- **Fix your weak keys:** the "keys you missed most" list tells you exactly what to practise.
- **See progress:** the history chart shows if you are getting faster.
- **Learning project:** you build a real typing engine, which teaches events, string handling and statistics.

## How it works
1. **The text:** `gen()` builds the text. *Easy* uses common words, *Medium* uses longer words with some capitals, *Hard* adds code symbols, punctuation, quotes, brackets and numbers. *Quote* mode picks a full sentence. All word lists are inside the code.
2. **One `<span>` per letter:** each character of the text is its own `<span>`. The letter you must type now gets the class `cur`, correct letters get `ok`, wrong ones get `bad`. Only the letters that changed are repainted, so it stays fast even with 1,800 letters.
3. **Capturing typing:** a transparent `<input>` covers the text box and receives the keys, so phones show their keyboard too. On every `input` event the app compares the **new** letters with the target text. Pasting is blocked.
4. **The timer starts on your first key**, not when the page loads. A 100 ms `setInterval` updates the screen. It only *displays* the time. The time itself comes from `performance.now()`, which is accurate.
5. **The maths:**
   - **WPM** = (correct characters ÷ 5) ÷ minutes. A "word" counts as 5 characters, which is the standard.
   - **Raw WPM** uses all typed characters, right or wrong.
   - **Accuracy** = (key presses − mistakes) ÷ key presses. A mistake counts the moment you press the key, even if you fix it with Backspace later. That is how real typing tests work.
6. **Chart:** the speed is sampled once per second and drawn as a line chart on a canvas. The history is a bar chart of your last 20 tests.
7. **Scrolling text:** the text box shows 3 lines. After each key, the app finds the position of the current letter and moves the text up with `translateY`, so you always type on the middle line.
8. **Saving:** settings, the last 30 results and the best WPM for each test type are kept in `localStorage`.
9. **Keys:** `Tab` or `Esc` starts a new text. Typing anywhere on the page focuses the box.

## Build it in 5 steps
1. **Show the text:** the word lists, `gen()`, one `<span>` per letter.
2. **Capture the keys:** the hidden input, comparing typed text with the target, colouring letters.
3. **Timer and stats:** start on the first key, live WPM and accuracy, the time-up rule.
4. **Result screen:** final numbers, rank, speed chart, missed keys.
5. **Polish:** modes and difficulty, history, best scores, scrolling text, restart keys.

## Challenges
- A "practice weak keys" mode that makes words using your most missed letters
- A keyboard picture on screen that lights up the next key
- Add your own text: paste a paragraph and practise it
- A sound on every key press (Web Audio, like in the Snake project)
