# PassAlong

**Practice quizzes that work with no internet, and results that come back as one short text message.**

A teacher writes a quiz and gets one small HTML file (about 17 KB for 6 questions). They send it once by WhatsApp, Bluetooth, USB stick or email. The learner opens it on any phone browser and practises fully offline: instant feedback, a worked explanation, and a second try. At the end the learner gets a short code like `PA-75NG-AMINA-0400-5A` and texts it back. The teacher pastes the codes in and sees which question to reteach first.

- Live teacher page: https://passalong.musunsai.workers.dev
- Sample learner quiz: https://passalong.musunsai.workers.dev/sample-quiz.html (open it, then turn off Wi-Fi and data: it keeps working)

## The barrier

Many learners have a phone but not steady internet or money for data. Most quiz tools need a live connection for every question and for sending results back. PassAlong needs the internet zero times on the learner's side: once the file is on the phone, practising, getting feedback and reporting results all work offline. The result costs one SMS.

## Try it in one minute

1. Open the teacher page and press **See a class's results**. It fills in 8 made-up learner codes (plus one with a typo) for the sample quiz.
2. Press **Show results**. The **Reteach first** list shows the questions fewer than 70% of learners got right on the first try, hardest first, with the most common wrong answer. The typo code is rejected with a message instead of being counted wrong.
3. Open the sample quiz, answer, check, retry, and look at your own code.

## How it works

- **Teacher page** (`index.html`): write questions (4 options, one correct, optional explanation), pick a read-aloud language, optionally add a phone number for the "Send as text message" link. The quiz is saved in the browser. **Download** makes the self-contained quiz file. **Share** uses the phone's share sheet where the browser supports sharing files.
- **Quiz file** (built by `quizfile.js`): one HTML file with everything inside, with no network requests. It has instant feedback, explanations, a retry that keeps correct answers, Read aloud (the device's own speech voices), Larger text and High contrast toggles, a skip link, and progress saved on the device so a closed tab does not lose work.
- **Result code** (`codec.js`): the learner's first-try answers packed into a few characters (2 bits per answer, Crockford base32), with the quiz ID, the nickname and a 2-character check. A mistyped code is caught instead of being counted as wrong answers. Common misreadings (O for 0, I or L for 1) are accepted.
- **Results** (Step 3): paste codes, one per line. You get the class's percentage per question, the reteach list, a per-learner table, and a CSV download. To read codes for an older quiz, open that quiz's .html file as the answer key.

## Accessibility checks I ran (Dec 20, 2026)

- Lighthouse (mobile): Accessibility 100 on both the teacher page and the sample quiz.
- Keyboard only: Tab reaches the skip link, Enter jumps to question 1, arrow keys choose answers, and focus stays visible.
- Offline: opened the quiz file from disk with the network switched off in Chrome DevTools at 360 x 740. Answering, feedback, retry, the result code and saved progress after a reload all worked.
- Answers are never shown by colour alone: each result says "Correct." or "Not yet." in words.

I did not test with a real screen reader, on real low-end phones, or real SMS sending, so I do not claim it is accessible to everyone.

## Limitations

- Multiple choice only, 4 options, up to 20 questions per quiz.
- The code records first-try answers only (that is what the teacher needs to see).
- Nicknames are up to 10 letters or digits, A-Z and 0-9.
- Read aloud uses the voices installed on the device, so some languages may not be spoken on some phones. The button is hidden if the browser has no speech support.
- If the teacher adds a phone number, it is written inside the quiz file. The teacher page says so.
- Progress is saved in the browser, so on a shared phone the next learner should use their own nickname.

## Run it yourself

No build tools or libraries. Open `index.html` in a browser, or:

```
node test_codec.js      # 500 encode/decode round trips plus typo checks
node build_sample.js    # builds public/ and checks the sample file has no network calls
npx wrangler deploy     # optional: publish public/ to Cloudflare Workers
```

## Credits and disclosure

- Built on Dec 20, 2026 for AccessED Hacks. No pre-existing code.
- No third-party libraries, fonts, images or other assets. All names and results in the sample are made up.
- AI assistance: much of the code and writing was drafted with the AI coding assistant Claude Code (Anthropic), and every feature described here was run and tested in a browser before submitting.

MIT License.
