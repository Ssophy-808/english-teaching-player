const assert = require("node:assert/strict");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const worksheetHomeHtml = require("node:fs").readFileSync(path.join(root, "index.html"), "utf8");
const worksheetHomeSource = require("node:fs").readFileSync(path.join(root, "js/app.js"), "utf8");
assert.match(worksheetHomeHtml, /<section class="library" aria-labelledby="library-title">/, "Day 1–Day 4 worksheet library must remain visible on the home page");
assert.match(worksheetHomeHtml, /自選出卷（獨立功能）/, "Custom test builder must have a separate entry point");
assert.match(worksheetHomeSource, /action: `worksheet:\$\{lesson\.id\}`/, "Day cards must open the original worksheet builder directly");
assert.match(worksheetHomeSource, /window\.WorksheetBuilder\?\.open\(\)/, "Day worksheet entry must not depend on the lesson player");
global.window = global;
require(path.join(root, "data/book1.js"));
require(path.join(root, "data/book1-activities.js"));
require(path.join(root, "data/book1-passport.js"));
require(path.join(root, "data/book2.js"));
require(path.join(root, "data/book3.js"));
require(path.join(root, "data/book3-review.js"));
require(path.join(root, "data/review-units.js"));
require(path.join(root, "data/practice-data.js"));
require(path.join(root, "data/phonics-data.js"));
require(path.join(root, "data/listening-data.js"));

assert.match(global.LISTENING_CONFIG.publicPlayerUrl, /^https:\/\//, "Listening QR codes must use a public HTTPS player URL");
const listeningItems = Object.values(global.LISTENING_ITEMS || {});
assert.ok(listeningItems.some((item) => item.kind === "context"), "Come to Live listening data must exist");
assert.ok(listeningItems.some((item) => item.kind === "phonics-word"), "Sound It Out listening data must exist");
for (let unit = 1; unit <= 12; unit += 1) {
  const unitItems = listeningItems.filter((item) => item.source === `sio2/unit${unit}` && item.kind === "phonics-word");
  assert.ok(unitItems.length >= 3, `Sound It Out Unit ${unit} must provide at least three listening questions`);
  const sio3Items = listeningItems.filter((item) => item.source === `sio3/unit${unit}` && item.kind === "phonics-word");
  assert.equal(sio3Items.length, 10, `Sound It Out 3 Unit ${unit} must provide exactly ten listening questions`);
}
const sio3 = (global.PHONICS_COURSES || []).find((course) => course.id === "sio3");
assert.equal(sio3?.units.length, 12, "Sound It Out 3 must contain 12 units");
const testBuilderSource = require("node:fs").readFileSync(path.join(root, "js/test-builder.js"), "utf8");
assert.doesNotMatch(testBuilderSource, /phonics-choice|phonics-odd/, "Custom tests must keep only Sound It Out listening questions");
assert.doesNotMatch(testBuilderSource, /"cloze", "複習克漏字"/, "Custom tests must remove the old Reading Cloze type");
["grammar-circle", "read-write-clues", "guided-reading", "word-path"].forEach((type) => assert.match(testBuilderSource, new RegExp(type), "Custom tests must include " + type));
listeningItems.forEach((item) => {
  assert.equal(item.choices.length, 3, `${item.source} listening must have three choices`);
  assert.equal(item.choices.filter((choice) => choice === item.answer).length, 1, `${item.source} listening must have exactly one correct choice`);
  assert.ok(item.transcript.length >= 2, `${item.source} listening must include a teacher transcript`);
  assert.ok(require("node:fs").existsSync(path.join(root, item.audio)), `${item.audio} must exist`);
});

const passportSnapshot = JSON.stringify(global.CURRICULUM_BOOKS.map((book) =>
  book.units.map((unit) => unit.passportSentences || [])));
require(path.join(root, "data/course-schema.js"));
require(path.join(root, "js/teaching-flow.js"));
require(path.join(root, "data/worksheet-unit-packs.js"));
require(path.join(root, "data/day3-readings.js"));
require(path.join(root, "data/worksheet-data.js"));
require(path.join(root, "js/worksheet-components.js"));

const books = global.COURSE_CATALOG.filter((book) => ["book-1", "book-2", "book-3"].includes(book.id));
assert.equal(books.length, 3, "Book 1, Book 2, and Book 3 must exist");

const readingClozeQuestions = books.flatMap((book) => book.units)
  .flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.steps)
  .filter((step) => step.activity === "practice-loop")
  .flatMap((step) => step.practiceLoop.questions)
  .filter((question) => question.type === "reading-cloze");
assert.ok(readingClozeQuestions.length >= 1, "Practice sets must include a Reading Cloze demo");
readingClozeQuestions.forEach((question) => {
  const blanks = question.passage.filter((part) => part && typeof part === "object" && Number.isInteger(part.blank));
  assert.equal(question.wordBank, undefined, "Reading Cloze must not provide a Word Bank");
  assert.equal(question.answers.length, blanks.length, "Reading Cloze must provide one answer per blank");
  const passageText = question.passage.filter((part) => typeof part === "string").join("");
  assert.ok((passageText.match(/[.!?](?:\s|$)/g) || []).length >= 3, "Reading Cloze must be a connected passage of at least three sentences");
});
books.forEach((book) => {
  assert.equal(book.units.filter((unit) => !unit.isReview).length, 9, `${book.id} must have 9 teaching units`);
  assert.equal(book.units.filter((unit) => unit.isReview).length, 4, `${book.id} must have three section reviews and one final review`);
  book.units.forEach((unit) => {
    const expectedDays = unit.isReview && unit.reviewRange === "1–9" ? 5 : 4;
    assert.equal(unit.lessons.length, expectedDays, `${book.id}/${unit.id} must have ${expectedDays} days`);
    unit.lessons.forEach((lesson, index) => {
      const sports = book.id === "book-3" && unit.id === "unit-7";
      assert.equal(lesson.worksheet.pages.length, 5);
      if (sports) {
        assert.ok(lesson.worksheet.pages.every((p,i)=>p.items.length === (index===2 && i===4 ? 5 : 8)), lesson.worksheet.pages.map(p=>p.type+":"+p.items.length).join(" "));
        assert.ok(lesson.worksheet.pages.every(p=>p.type !== "template_situation_response"));
      }
      lesson.worksheet.pages.forEach((page, pageIndex) => {
        const allItems=page.items.concat(page.extraPractice || []);
        if(page.type==="template_picture_answer") {
          assert.ok(page.items.length>=8 && !page.extraPractice, book.id+"/"+unit.id+" must use picture questions throughout");
          assert.ok(page.items.every(i=>i.asset?.image || i.asset?.sprite?.src || i.asset?.visual));
        }
        const readingSlot = index===2 && pageIndex===4;
        if (readingSlot) {
          assert.equal(page.type,"reading_comprehension");
          assert.equal(allItems.length,5);
          assert.equal(new Set(page.items.map(item=>item.prompt)).size,5);
          assert.ok(page.passageLines.length>=3);
        } else assert.ok(page.items.length >= 8, `${book.id}/${unit.id}/Day ${index+1}/page ${pageIndex+1}: ${page.type} needs eight native items`);
        assert.ok(!page.extraPractice?.length, "Never pad a page with another task");
        assert.ok(allItems.every(i=>i.expectedAnswer || i.answer));
        const workshop = page.type.startsWith("lesson_workshop_") || page.type === "lesson_application_check";
        if(page.type==="passage_fill") {
          assert.equal(page.items.length,8);
          assert.ok(page.items.every(i=>page.bank.includes(i.key.toLowerCase())));
        }
        assert.ok(page.items.length > 0, `${lesson.id}/${page.type} must contain questions`);
        const textContextTypes = new Set(["reading_comprehension","passage_fill","choose_next_line", "put_dialogue_in_order", "read_find_mistake", "use_information", "change_one_part", "which_sentence_not_fit", "complete_information", "grammar_circle", "story_cloze", "word_path", "read_and_check"]);
        assert.ok(workshop || ["order_match","sport_passage","circle_draw","reading_cloze"].includes(page.type) || (sports && page.type === "matching") || textContextTypes.has(page.type) || page.fruitScene || (page.heroAssets || []).length > 0 || (page.sceneAssets || []).length > 0 || page.items.some((item) => item.asset?.image || item.asset?.sprite?.src || item.asset?.visual), `${lesson.id}/${page.type} must contain visible picture assets or a shared text context`);
        if (page.type === "sentence_transform") page.items.forEach((item) => {
          const source = item.prompt.split("→")[0].trim();
          const sourceIsNegative = /\b(?:am|is|are) not\b|\b(?:cannot|can't|do not|don't|does not|doesn't)\b/i.test(source);
          assert.equal(item.prompt.includes("Change to affirmative."), sourceIsNegative, `${lesson.id} transform direction must match source polarity`);
          assert.notEqual(item.expectedAnswer, source, `${lesson.id} sentence transformation must change the sentence`);
        });
        const studentMarkup = global.WorksheetComponents.studentPage(lesson, page, 0, 1);
        if (workshop) {
          assert.match(studentMarkup,/wb-practice-rows/);
        } else if (page.type === "put_dialogue_in_order" && page.orderOnly) {
          assert.equal((studentMarkup.match(/class="wb-order-answer"/g) || []).length, page.items.length);
          assert.doesNotMatch(studentMarkup, /Write the complete conversation/);
        } else if (page.type === "circle_draw") {
          assert.match(studentMarkup,/wb-draw-boxes/);
          assert.equal(page.items.length,8);
        } else if (page.type === "read_and_check") {
          assert.equal((studentMarkup.match(/class="wb-check-box"/g) || []).length, page.items.length * 2);
          assert.doesNotMatch(studentMarkup, /wb-handwriting-row|<img/);
          for (const { fragments, prompt, expectedAnswer } of page.items) {
            assert.equal(new Set(fragments).size, 2);
            assert.equal(fragments.filter((choice) => `${choice} ${prompt}` === expectedAnswer).length, 1);
          }
        } else {
          if (["matching","multiple_choice","choose_next_line","which_sentence_not_fit","complete_information"].includes(page.type)) assert.doesNotMatch(studentMarkup,/wb-matching-write|wb-context-write|class="wb-extra"/);
          else assert.match(studentMarkup, /wb-handwriting-row/, `${lesson.id}/${page.type} must include four-line handwriting guides`);
        }
        const itemLimit = 8;
        if (["matching","multiple_choice"].includes(page.type)) assert.ok(page.items.length===8 && !page.extraPractice);
        assert.ok(page.items.length <= itemLimit, `${lesson.id}/${page.type} must leave one full-width writing row per sentence`);
        if (page.type === "unscramble") page.items.forEach((item) => {
          assert.doesNotMatch(item.expectedAnswer, /[.!?]\s+[A-Z]/, `${lesson.id} unscramble items must contain only one sentence`);
        });
      });
      assert.ok(lesson.steps.length > 0, `${lesson.id} must have player steps`);
      assert.ok(lesson.steps.some((step) => step.activity === "flow-games" || step.activity === "guided-practice" || step.activity === "practice-loop" || step.activity === "picture-flash" || step.activity === "boss-battle"), `${lesson.id} must include an activity`);
      assert.equal(Number(String(lesson.day).match(/\d+/)[0]), index + 1);
    });
  });
});

books.forEach((book) => book.units.filter((unit) => !unit.isReview).forEach((unit) => {
  const standardDays = unit.lessons.length === 4 && unit.lessons[1].worksheet.pages[0].type === "reading_comprehension";
  if (!standardDays) return;
  const finalWritingType = unit.lessons[3].worksheet.pages[3].type;
  const applicationType = unit.lessons[3].worksheet.pages[2].type;
  assert.ok(["circle_draw","lesson_application_check", "template_classroom_checklist", "use_information"].includes(applicationType), `${book.id}/${unit.id} Day 4 must include a distinct application task`);
  assert.ok(["multiple_choice", "template_mixed_answer_review"].includes(finalWritingType), `${book.id}/${unit.id} Day 4 must finish with a mixed choice review or cumulative review`);
  const expectedMix = [
    ["template_picture_answer", "matching", "multiple_choice", "template_fix_mistakes"],
    ["reading_comprehension", "template_picture_question", "multiple_choice", "template_question_order"],
    ["template_guided_question", "multiple_choice", "template_mixed_correction", "template_answer_order"],
    ["template_independent_picture", "answer_questions", applicationType, finalWritingType]
  ];
  const representativeSlot = {
    "book-1/unit-1": [1, 2, "which_sentence_not_fit"],
    "book-1/unit-3": [1, 2, "complete_information"],
    "book-1/unit-6": [1, 2, "put_dialogue_in_order"],
    "book-2/unit-2": [2, 2, "change_one_part"],
    "book-2/unit-6": [2, 1, "choose_next_line"]
  }[`${book.id}/${unit.id}`];
  if (representativeSlot) expectedMix[representativeSlot[0]][representativeSlot[1]] = representativeSlot[2];
  if (book.id === "book-3" && unit.id === "unit-7") {
    ["read_and_check","order_match","reading_comprehension","read_and_check"].forEach((t,i)=>expectedMix[i].push(t));
  } else expectedMix.forEach((row,i)=>row.push(i===2 ? "reading_comprehension" : "lesson_workshop_"+(i+1)));
  assert.deepEqual(unit.lessons.map((lesson) => lesson.worksheet.pages.map((page) => page.type)), expectedMix, `${book.id}/${unit.id} must use a different activity mix on each day`);
  const pictureTypes = new Set(["template_picture_answer", "template_picture_question", "template_guided_question", "template_independent_picture", "multiple_choice"]);
  const nonPictureTypes = unit.lessons.flatMap((lesson) => lesson.worksheet.pages.filter((_,i)=>!(lesson.worksheet.day===3 && i===4)).map((page) => page.type)).filter((type) => !pictureTypes.has(type) && type !== "read_and_check");
  assert.equal(new Set(nonPictureTypes).size, nonPictureTypes.length, `${book.id}/${unit.id} must not repeat non-picture worksheet types across Day 1–4`);
  const reading = unit.lessons[1].worksheet.pages[0];
  const readingRange = book.id === "book-2" ? [3, 4] : [4, 6];
  const minimumQuestions = book.id === "book-2" ? 2 : 3;
  assert.ok(reading.passageLines.length >= readingRange[0] && reading.passageLines.length <= readingRange[1], `${book.id}/${unit.id} Day 2 reading must contain ${readingRange[0]}–${readingRange[1]} short sentences`);
  assert.ok(reading.items.length >= minimumQuestions, `${book.id}/${unit.id} Day 2 reading must include at least ${minimumQuestions} clear content questions`);
}));

{
  const actions = books.find((book) => book.id === "book-2").units.find((unit) => unit.id === "unit-6");
  const day3 = actions.lessons[2].worksheet.pages;
  assert.equal(day3[1].type, "choose_next_line", "Keep the Day 3 dialogue exercise");
  assert.equal(day3[2].type, "template_mixed_correction");
  assert.equal(day3[2].items.length, 8);
  assert.ok(day3[2].items.some(({ prompt, expectedAnswer }) => /^Goody can /.test(prompt) && /^Can Goody /.test(expectedAnswer)));
  assert.ok(day3[2].items.some(({ prompt, expectedAnswer }) => /\bto swim\?/.test(prompt) && /\byou two swim\?/.test(expectedAnswer)));
  assert.ok(day3[2].items.some(({expectedAnswer})=>expectedAnswer==="Is she happy?"));
  assert.doesNotMatch(JSON.stringify(actions.lessons.map(l=>l.worksheet.pages)),/\b(sings|swims|dances|jumps|runs|types|writes|reads|cans)\b/i);
}

{
  const review = books.find((book) => book.id === "book-3").units.find((unit) => unit.id === "unit-11");
  const pages = review.lessons[1].worksheet.pages;
  assert.equal(pages[3].type, "read_and_check");
  const seen = new Set();
  for (const lesson of review.lessons) {
    const daily = lesson.worksheet.pages;
    assert.ok(!daily.some(page => page.title === "Look and Write"));
    const checks = daily.filter(page => page.type === "read_and_check");
    assert.equal(checks.length, 1);
    assert.equal(checks[0].items.length, 8);
    for (const item of checks[0].items) {
      assert.ok(!seen.has(item.expectedAnswer), item.expectedAnswer);
      seen.add(item.expectedAnswer);
    }
  }
  assert.match(global.WorksheetComponents.answerPage(review.lessons[1], pages), /Does he have short curly hair\?/);
}

function expectedAnswerSubject(question) {
  const value = String(question).toLowerCase();
  if (/^(?:are|do|can) you\b|^(?:what|where) do you\b|^how old are you\b|^where are you\b|^who are you\b/.test(value)) return "i";
  if (/^am i\b|^who am i\b/.test(value)) return "you";
  if (/^(?:is|does) he\b|^what does he\b|^who is he\b|^how old is he\b|^where is he\b/.test(value)) return "he";
  if (/^(?:is|does) she\b|^what does she\b|^who is she\b|^how old is she\b|^where is she\b/.test(value)) return "she";
  if (/^(?:are|do) they\b|^what do they\b|^where are they\b/.test(value)) return "they";
  if (/^(?:are|do) we\b|^what do we\b/.test(value)) return "we";
  return "";
}

function actualAnswerSubject(answer) {
  const value = String(answer).toLowerCase().replace(/^(yes|no),\s*/, "");
  return value.match(/^(i|you|he|she|we|they)\b/)?.[1] || "";
}

books.forEach((book) => book.units.forEach((unit) => unit.lessons.forEach((lesson) => {
  lesson.worksheet.pages.forEach((page) => page.items.forEach((item) => {
    if (item.choices) {
      assert.ok(item.choices.includes(item.expectedAnswer), `${book.id}/${unit.id}/${lesson.id}/${page.type} must include its correct answer among the choices`);
    }
    const pair = String(item.expectedAnswer || "").split(" → ");
    if (pair.length === 2) {
      const expectedSubject = expectedAnswerSubject(pair[0]);
      const actualSubject = actualAnswerSubject(pair[1]);
      if (expectedSubject && actualSubject) {
        assert.equal(actualSubject, expectedSubject, `${book.id}/${unit.id}/${lesson.id} answer subject must match: ${pair.join(" → ")}`);
      }
    }
    assert.doesNotMatch(String(item.expectedAnswer || ""), /like to (?:Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\b/i, `${book.id}/${unit.id}/${lesson.id} must not use a weekday as an activity`);
    assert.doesNotMatch(String(item.expectedAnswer || ""), /\bmy me\b|\bone years old\b/i, `${book.id}/${unit.id}/${lesson.id} must use a natural family or age answer`);
    assert.doesNotMatch(String(item.expectedAnswer || ""), /^(?:What\s+)?(?:does|do)\s+[^?.!]+\s+(?:likes|wants|has)\b/i, `${book.id}/${unit.id}/${lesson.id} auxiliary questions must use the base verb`);
    assert.doesNotMatch(String(item.expectedAnswer || ""), /^(?:He|She|It)\s+(?:like|want|have)\b/i, `${book.id}/${unit.id}/${lesson.id} third-person answers must use the correct verb form`);
    assert.doesNotMatch(String(item.expectedAnswer || ""), /^(?:I|You|We|They)\s+(?:likes|wants|has)\b/i, `${book.id}/${unit.id}/${lesson.id} non-third-person answers must use the base verb`);
    assert.doesNotMatch(String(item.expectedAnswer || ""), /\b(?:undefined|null)\b/i, `${book.id}/${unit.id}/${lesson.id} answers must not contain missing data`);
    assert.doesNotMatch(String(item.prompt || ""), /\+\s*(?:complete question|check the grammar)/i, `${book.id}/${unit.id}/${lesson.id} must not use abstract plus-sign question cues`);
  }));
  lesson.worksheet.pages.filter((page) => page.type === "matching").forEach((page) => {
    if (!page.items.every((item) => String(item.expectedAnswer).includes(" → "))) return;
    const expectedPairs = page.items.flatMap((item) => String(item.expectedAnswer).split(" → ")).sort();
    const displayedPairs = page.items.flatMap((item) => [item.left, item.right]).sort();
    assert.deepEqual(displayedPairs, expectedPairs, `${book.id}/${unit.id}/${lesson.id} matching choices must contain every question and answer exactly once`);
  });
})));

const book1Unit4 = books.find((book) => book.id === "book-1").units.find((unit) => unit.id === "unit-4");
assert.ok(book1Unit4.lessons[0].worksheet.pages.every((page) => page.items.length >= 4 && page.items.length <= 8), "Book 1 Unit 4 must keep a useful, de-duplicated standard worksheet set");
const book1Unit4FirstPage = global.WorksheetComponents.studentPage(book1Unit4.lessons[0], book1Unit4.lessons[0].worksheet.pages[0], 0, 4);
assert.match(book1Unit4FirstPage, /wb-locked-template/, "Book 1 Unit 4 must use the same locked writing template as Book 3 Unit 4");
assert.match(book1Unit4FirstPage, /Look and Answer/, "Book 1 Unit 4 must retain the Book 3 Unit 4 page-title position");
assert.match(book1Unit4FirstPage, /Name:/, "Book 1 Unit 4 must retain the Book 3 Unit 4 name line");

books.forEach((book) => {
  const teachingUnits = book.units.filter((unit) => !unit.isReview);
  assert.notEqual(teachingUnits[0].lessons[3].worksheet.pages[3].title, "Mixed Question and Answer Review", `${book.id} first unit must keep its original Day 4 final page`);
  teachingUnits.slice(1).forEach((unit) => {
    const reviewPage = unit.lessons[3].worksheet.pages[3];
    assert.equal(reviewPage.title, "Mixed Question and Answer Review", `${book.id}/${unit.id} Day 4 must end with a mixed review worksheet`);
    assert.ok(reviewPage.items.length >= 3 && reviewPage.items.length <= 8, `${book.id}/${unit.id} mixed review must keep only the available non-repeating questions`);
    assert.ok(reviewPage.items.every((item) => /\?$/.test(item.prompt)), `${book.id}/${unit.id} mixed review must give complete questions`);
    assert.ok(reviewPage.items.every((item) => item.asset?.image || item.asset?.sprite?.src || item.asset?.visual), `${book.id}/${unit.id} mixed review must give a picture for every question`);
    assert.ok(reviewPage.items.every((item) => !/^Answer:/i.test(item.prompt)), `${book.id}/${unit.id} mixed review must ask children to write answers, not questions`);
    reviewPage.items.forEach((item) => {
      const expectedSubject = expectedAnswerSubject(item.prompt);
      const actualSubject = actualAnswerSubject(item.expectedAnswer);
      if (expectedSubject && actualSubject) assert.equal(actualSubject, expectedSubject, `${book.id}/${unit.id} mixed review question and answer subjects must match`);
      assert.doesNotMatch(item.expectedAnswer, /\bmangos\b/i, `${book.id}/${unit.id} must spell mangoes correctly`);
    });
  });
});

const reviewFocusTypesSeen = new Set();
books.forEach((book) => {
  const reviews = book.units.filter((unit) => unit.isReview);
  assert.deepEqual(reviews.map((unit) => unit.reviewRange), ["1–3", "4–6", "7–9", "1–9"], `${book.id} must include three section reviews and a final 1–9 review`);
  reviews.forEach((review) => {
    const finalReview = review.reviewRange === "1–9";
    assert.equal(review.lessons.length, finalReview ? 5 : 4, `${book.id}/${review.id} must have the correct review day count`);
    assert.equal(review.reviewSections.length, finalReview ? 9 : 3, `${book.id}/${review.id} must combine the correct source units`);
    const focusTypeByRange = {
      "book-1": { "1–3": "grammar_circle", "4–6": "word_path", "7–9": "word_path" },
      "book-2": { "1–3": "read_write_clues", "4–6": "word_path", "7–9": "story_cloze" },
      "book-3": { "1–3": "grammar_circle", "4–6": "read_write_clues", "7–9": "story_cloze" }
    };
    const rangeForDay = (day) => finalReview ? ["1–3", "4–6", "7–9"][(day - 1) % 3] : review.reviewRange;
    const expectedFirstPageTypes = review.lessons.map((lesson) => {
      const day = Number(lesson.worksheet.day);
      if (day === 2) return "template_picture_question";
      if (day === 3) return "answer_questions";
      if (book.id === "book-3" && review.reviewRange === "4–6") return "read_and_check";
      return focusTypeByRange[book.id][rangeForDay(day)];
    });
    assert.deepEqual(review.lessons.map((lesson) => lesson.worksheet.pages[0].type), expectedFirstPageTypes, book.id + "/" + review.id + " must increase independence across all review days");
    const worksheetJson = JSON.stringify(review.lessons.map((lesson) => lesson.worksheet.pages));
    assert.ok(!worksheetJson.includes("[Unit "), book.id + "/" + review.id + " must not label individual questions by unit number");
    assert.doesNotMatch(worksheetJson, /reading_cloze/, book.id + "/" + review.id + " must not use the removed Reading Cloze format");
    const focusPages = review.lessons.flatMap((lesson) => lesson.worksheet.pages)
      .filter((page) => ["grammar_circle", "read_write_clues", "story_cloze", "word_path", "read_and_check"].includes(page.type));
    assert.ok(focusPages.length >= 2, book.id + "/" + review.id + " must use grammar-matched review focus pages");
    focusPages.forEach((page) => {
      reviewFocusTypesSeen.add(page.type);
      if (["read_and_check","grammar_circle","word_path","story_cloze"].includes(page.type)) assert.equal(page.items.length, 8);
      else assert.ok(page.items.length >= 8, book.id + "/" + review.id + "/" + page.type + " needs eight focused items");
      const answers = page.items.map((item) => item.expectedAnswer);
      assert.ok(answers.every(Boolean), book.id + "/" + review.id + "/" + page.type + " needs a reference answer for every item");
      assert.equal(new Set(answers.map((answer) => answer.toLowerCase())).size, answers.length, book.id + "/" + review.id + "/" + page.type + " answers must be unique");
      if (page.type === "grammar_circle" || page.type === "word_path") {
        assert.ok(page.items.every((item) => item.prompt.includes("[") && item.prompt.includes("/") && item.prompt.includes("]")), book.id + "/" + review.id + "/" + page.type + " needs visible word choices");
      }
      if (page.type === "read_write_clues") {
        assert.ok(page.items.every((item) => item.asset), book.id + "/" + review.id + "/read_write_clues needs a picture for every item");
      }
      if (page.type === "story_cloze") {
        assert.notEqual(book.id, "book-1", "Book 1 must not use a reading passage");
        const expectedLines = book.id === "book-2" ? [3, 4] : [4, 6];
        assert.ok(page.introLines.length >= expectedLines[0] && page.introLines.length <= expectedLines[1], book.id + "/" + review.id + "/story_cloze must fit its book reading length");
        assert.ok(page.items.every((item) => item.asset), book.id + "/" + review.id + "/story_cloze needs a supporting picture for every question");
      }
    });    assert.match(worksheetJson, /answer_questions/, `${book.id}/${review.id} must include complete question-and-answer practice`);
  });
});

const answerQuestionPages = books.flatMap((book) => book.units)
  .flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "answer_questions");
assert.ok(answerQuestionPages.length > 0, "Worksheets must include answer-question practice");
answerQuestionPages.forEach((page) => {
  assert.equal(page.showPictures, true, `${page.title} must display pictures`);
  assert.ok(page.items.every((item) => item.asset), `${page.title} needs a picture for every question`);
});
books.forEach((book) => book.units.forEach((unit) => unit.lessons.forEach((lesson) => {
  lesson.worksheet.pages.filter((page) => page.title === "Answer the Questions").forEach((page) => {
    const location = `${book.id}/${unit.id}/Day ${lesson.worksheet.day}`;
    const expected = 8;
    assert.equal(page.items.length, expected, `${location} must use the full available question count`);
    assert.equal(new Set(page.items.map((item) => item.prompt.toLowerCase().trim())).size, expected);
    assert.equal(new Set(page.items.map((item) => item.expectedAnswer.toLowerCase().trim())).size, expected);
    const html = global.WorksheetComponents.studentPage(lesson, page, 0, 1);
    assert.equal((html.split('<section class="wb-extra">')[0].match(/wb-handwriting-row/g) || []).length, expected, `${location} must show four-line guides`);
    assert.equal((html.match(/Picture clue/g) || []).length, expected, `${location} must render each picture cue`);
  });
})));

const multipleChoicePages = books.flatMap((book) => book.units)
  .flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "multiple_choice");
const book3ChoicePages = books.find((book) => book.id === "book-3").units
  .flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.worksheet.pages
    .filter((page) => page.type === "multiple_choice").map((page) => ({ unit, lesson, page }))));
for (const { unit, lesson, page } of book3ChoicePages) {
  const position = `Book 3 ${unit.id} day ${lesson.worksheet.day} ${page.title}`;
  const count = 8;
  assert.equal(page.items.length, count, position);
  assert.equal(new Set(page.items.map((item) => item.prompt.toLowerCase())).size, count, position);
  assert.equal(new Set(page.items.map((item) => item.expectedAnswer.toLowerCase())).size, count, position);
  const distribution = [0, 0, 0];
  for (const item of page.items) {
    assert.equal(new Set(item.choices).size, 3);
    assert.equal(item.choices.filter((choice) => choice === item.expectedAnswer).length, 1);
    distribution[item.choices.indexOf(item.expectedAnswer)] += 1;
  }
  assert.ok(Math.max(...distribution)-Math.min(...distribution)<=1, `${position} should have balanced A/B/C answers`);
}
const colorLessons = books.find((book) => book.id === "book-1").units.find((unit) => unit.id === "unit-6").lessons;
const mockTestBook = { value: "book-1", addEventListener() {} };
const testBuilderContext = {
  window: global,
  document: { getElementById: () => mockTestBook }
};
vm.runInNewContext(testBuilderSource.replace(/\binit\(\);(?=\s*\}\)\(\);\s*$)/, "window.__testBuilderChecks = { buildPools, selectDiverse };"), testBuilderContext);
const { buildPools, selectDiverse } = global.__testBuilderChecks;
delete global.__testBuilderChecks;
const colorUnit = books.find((book) => book.id === "book-1").units.find((unit) => unit.id === "unit-6");
const colorPools = buildPools([colorUnit]);
assert.ok(colorPools.reorder.length > 0);
assert.ok(colorPools.reorder.every(item => global.WorksheetData.fitsReorder(item.answer, "book-1")));
for (const book of books) for (const unit of book.units) for (const lesson of unit.lessons) {
  for (const page of lesson.worksheet.pages) for (const item of page.items) {
    if (["unscramble","template_question_order","template_answer_order"].includes(page.type)
      || /^Put (?:the (?:answer|question|sentence) )?in order:/i.test(item.prompt)) {
      assert.ok(global.WorksheetData.fitsReorder(item.expectedAnswer, book.id), item.expectedAnswer);
    }
  }
}
assert.equal(global.WorksheetData.fitsReorder("Yes, I do.", "book-3"), false);
assert.equal(global.WorksheetData.fitsReorder("I like to play ping-pong.", "book-3"), false);
assert.equal(books[2].units.find(u => u.id === "unit-7").lessons[0].worksheet.pages[3].items[3].expectedAnswer, "My friends like to play golf.");
const colorQuestions = colorPools["image-sentence"];
assert.equal(new Set(colorQuestions.map((item) => item.asset.word)).size, 10, "Custom tests must have all ten reviewed colors");
assert.ok(colorQuestions.every((item) => item.asset.sprite?.src.endsWith("color-school-grid.svg")));
const objectColors = new Map();
const colorObjects = new Map();
const colorSpriteSource = require("node:fs").readFileSync(path.join(root, colorQuestions[0].asset.sprite.src), "utf8");
const palette = ["#e64646", "#ffd23f", "#5cc357", "#4e9df0", "#f777b5", "#29292d", "#ffffff", "#9f6537", "#fd9946", "#ac75dd"];
const symbols = ["book", "pen", "pencil", "ruler", "eraser", "case", "bag", "desk", "chair"];
for (const { asset, prompt, answer, givenAnswer } of colorQuestions) {
  const { objectWord, word, sprite } = asset;
  if (!objectColors.has(objectWord)) objectColors.set(objectWord, new Set());
  if (!colorObjects.has(word)) colorObjects.set(word, new Set());
  objectColors.get(objectWord).add(word);
  colorObjects.get(word).add(objectWord);
  assert.equal(sprite.cols, 10);
  assert.equal(sprite.rows, 9);
  assert.ok(colorSpriteSource.includes(`href="#${symbols[sprite.row]}" x="${sprite.col * 100}" y="${sprite.row * 100}" fill="${palette[sprite.col]}"`));
  const question = givenAnswer ? answer : prompt;
  const response = givenAnswer || answer;
  if (question.startsWith("Is ")) assert.equal(response.startsWith("Yes,"), question.endsWith(` ${word}?`));
}
assert.equal(objectColors.size, 9);
assert.ok([...objectColors.values()].every((colors) => colors.size === 10));
assert.ok([...colorObjects.values()].every((objects) => objects.size === 9));
assert.ok(colorQuestions.some((item) => item.givenAnswer));
assert.ok(colorQuestions.every((item) => (item.givenAnswer || item.answer).endsWith(` ${item.asset.word}.`)));
for (let i = 0; i < 12; i += 1) {
  const vocabulary = selectDiverse(colorPools["vocab-image"], 2, []);
  const mixed = [...vocabulary, ...selectDiverse(colorQuestions, 8, vocabulary)];
  assert.equal(new Set(mixed.map((item) => item.pictureGroup)).size, 10, "Custom tests should use available colors before repeating them");
  const longSet = selectDiverse(colorQuestions, 20, []);
  for (const word of colorObjects.keys()) {
    assert.equal(longSet.filter((item) => item.asset.word === word).length, 2, "Long color tests should repeat every color");
  }
}
for (const book of books) for (const unit of book.units) for (const lesson of unit.lessons) {
  lesson.worksheet.pages.forEach((page, index) => {
    assert.ok(page.items.length >= 2, `${book.id}/${unit.id}/Day ${lesson.worksheet.day}/Page ${index + 1}: ${page.title} must not collapse to a single item`);
  });
}
const locationLessons = books.find((book) => book.id === "book-2").units.find((unit) => unit.id === "unit-7").lessons;
const abilityLessons = books.find((book) => book.id === "book-2").units.find((unit) => unit.id === "unit-6").lessons;
const abilityReorder = abilityLessons[1].worksheet.pages[3];
assert.equal(abilityReorder.type, "template_question_order");
assert.equal(abilityReorder.items.length, 8);
for (const { prompt, expectedAnswer } of abilityReorder.items) {
  const [, subject] = expectedAnswer.match(/^Can (.+) (?:sing|swim|type|dance|write|read)\?$/);
  assert.ok(subject.includes(" "), "Use a noun phrase or multiple names, not a bare pronoun");
  const chunks = prompt.split(" / ");
  assert.ok(chunks.length <= 6);
  assert.equal(chunks.at(-1), "?");
  assert.notEqual(chunks.join(" ").replace(" ?", "?"), expectedAnswer);
  assert.deepEqual(chunks.join(" ").split(" ").sort(), expectedAnswer.replace("?", " ?").split(" ").sort());
}
const abilityDialogue = abilityLessons[2].worksheet.pages[1];
assert.equal(abilityDialogue.type, "choose_next_line");
assert.equal(abilityDialogue.items.length, 8);
assert.ok(abilityLessons.every((lesson) => lesson.worksheet.pages
  .filter((page) => ["multiple_choice", "choose_next_line"].includes(page.type))
  .every((page) => page.items.length === 8)), "Book 2 Unit 6 choice pages must use their native items");
for (const item of abilityDialogue.items) {
  assert.ok(item.contextLines.length >= 2);
  assert.equal(new Set(item.choices).size, 3);
  assert.equal(item.choices.filter((choice) => choice === item.expectedAnswer).length, 1);
}
assert.deepEqual([0, 1, 2].map((slot) => abilityDialogue.items
  .filter((item) => item.choices[slot] === item.expectedAnswer).length).sort(), [2, 3, 3]);
const abilityComparison = abilityLessons[3].worksheet.pages[2];
assert.equal(abilityComparison.type, "use_information");
const { columns: abilityColumns, rows: abilityRows } = abilityComparison.pictureTable;
const abilityWords = new Set(abilityColumns.map(({ word }) => word));
assert.equal(abilityWords.size, 8);
assert.equal(abilityRows.length, 4);
const abilityFacts = new Map(abilityRows.map(({ name, can }) => [name, new Set(can)]));
assert.ok(abilityRows.every(({ can }) => can.every((word) => abilityWords.has(word))));
assert.ok(abilityColumns.every(({ asset }) => asset?.image || asset?.sprite?.src));
const abilityHtml = global.WorksheetComponents.studentPage(abilityLessons[3], abilityComparison, 2, 4);
const abilityTableHtml = abilityHtml.match(/<table\b.*?<\/table>/s)[0];
assert.equal((abilityTableHtml.match(/scope="col"/g) || []).length, 8);
assert.equal((abilityTableHtml.match(/<td>[✓✗]<\/td>/g) || []).length, 32);
assert.doesNotMatch(abilityTableHtml, /\b(?:jump|read|write|type|dance|sing|run|swim)\b/i);
assert.equal((abilityHtml.match(/wb-handwriting-row/g) || []).length, 8);
assert.deepEqual(abilityComparison.items.slice(0,4).map(({ prompt, expectedAnswer }) => {
  const [, subject, actions] = prompt.match(/^Can (Lumi and Ludi|Goody and Mia|Lumi|Ludi) (.+)\?$/);
  const people = subject.split(" and ");
  const verbs = actions.split(" and ");
  assert.ok(verbs.every((verb) => abilityWords.has(verb)));
  const yes = people.every((person) => verbs.every((verb) => abilityFacts.get(person).has(verb)));
  const pronoun = people.length > 1 ? "they" : subject === "Lumi" ? "she" : "he";
  return expectedAnswer === (yes ? `Yes, ${pronoun} can.` : `No, ${pronoun} can't.`);
}), [true, true, true, true]);
for(const {prompt,expectedAnswer} of abilityComparison.items.slice(4)) {
  const verbs = prompt.match(/^Who can (.+)\?$/)[1].split(" and ");
  const names = [...abilityFacts].filter(([,can])=>verbs.every(v=>can.has(v))).map(([name])=>name);
  assert.equal(names.length,1);
  assert.equal(expectedAnswer,names[0]+" can "+verbs.join(" and ")+".");
}
[[1, 1], [3, 1], [6, 2]].forEach(([unitNumber, pageIndex]) => {
  const unit = books.find((book) => book.id === "book-3").units.find((item) => item.id === `unit-${unitNumber}`);
  const lesson = unit.lessons[3];
  const page = lesson.worksheet.pages[pageIndex];
  assert.equal(lesson.worksheet.pages.length, 5);
  assert.equal(page.type, "use_information");
  const { columns, rows } = page.pictureTable;
  assert.equal(columns.length, 6);
  assert.equal(rows.length, 4);
  assert.ok(columns.every(({ asset }) => (asset?.image || asset?.sprite?.src)
    && require("node:fs").existsSync(path.join(root, asset.image || asset.sprite.src))));
  assert.ok(rows.every(({ checked }) => checked.every((word) => columns.some((column) => column.word === word))));
  const html = global.WorksheetComponents.studentPage(lesson, page, pageIndex, 4);
  const table = html.match(/<table\b.*?<\/table>/s)[0];
  assert.equal((table.match(/scope="col"/g) || []).length, 6);
  assert.equal((table.match(/<td>[✓✗]<\/td>/g) || []).length, 24);
  assert.equal(page.items.length, 8);
  assert.equal((html.match(/wb-handwriting-row/g) || []).length, 8);
  const tableText = table.replace(/<[^>]*>/g, " ");
  assert.ok(columns.every(({ word }) => !tableText.includes(word)), "The chart must not print vocabulary labels");
});
assert.equal(locationLessons[0].worksheet.pages[0].items.length, 8);
const sportsLesson = books.find((book) => book.id === "book-3").units.find((unit) => unit.id === "unit-7").lessons[2];
for (const lesson of books[2].units.find(u => u.id === "unit-7").lessons) {
  const subjects = new Set();
  for (const page of lesson.worksheet.pages) for (const item of page.items) {
    for (const line of [item.prompt, item.expectedAnswer, item.left]) {
      const match = String(line).match(/^(?:What )?(do|does) (.+?) like to (?:do|play)\b/i);
      if (match) subjects.add(match[2].toLowerCase());
    }
  }
  assert.ok(subjects.size >= 6, "Unit 7 sports questions need varied subjects on Day " + lesson.worksheet.day);
}
assert.equal(sportsLesson.worksheet.pages.find((page) => page.type === "template_answer_order").items.length, 8);
const colorPicturePage = colorLessons[0].worksheet.pages[0];
const colorDialoguePage = colorLessons[1].worksheet.pages[2];
assert.equal(colorDialoguePage.type, "put_dialogue_in_order");
assert.equal(colorDialoguePage.items.length, 8);
for (const item of colorDialoguePage.items) {
  assert.equal(item.lines.length, 4);
  assert.deepEqual(item.expectedAnswer.split(" → ").sort(), ["A", "B", "C", "D"]);
}
assert.equal(colorPicturePage.type, "template_picture_answer");
assert.equal(colorPicturePage.items.length, 8, "The color picture worksheet must not collapse to one repeated question");
assert.equal(new Set(colorPicturePage.items.map((item) => item.asset.word)).size, 8);
assert.ok(colorPicturePage.items.some((item) => /^Yes,/.test(item.expectedAnswer)));
assert.ok(colorPicturePage.items.some((item) => /^No,/.test(item.expectedAnswer)));
for (const item of colorPicturePage.items) {
  assert.ok(item.asset.image || item.asset.sprite?.src, "Each color needs an actual picture");
  assert.ok(item.expectedAnswer.endsWith(` ${item.asset.word}.`), "The answer must match the picture color");
}
for (const lesson of colorLessons) {
  assert.ok(lesson.worksheet.pages.every((page) => page.items.length >= 2), "No color worksheet should be left with one item");
  const text = JSON.stringify(lesson.worksheet.pages);
  assert.match(text, /Is your (?:book|pen|pencil|ruler|eraser|pencil case|school bag|desk|chair) \w+\?/);
  assert.match(text, /Is the (?:book|pen|pencil|ruler|eraser|pencil case|school bag|desk|chair) \w+\?/);
}
multipleChoicePages.forEach((page) => {
  const correctPositions = page.items.map((item) => item.choices.indexOf(item.expectedAnswer));
  assert.ok(correctPositions.every((position) => position >= 0), `${page.title} must include its correct answer`);
  if (page.items.length >= 3) {
    assert.deepEqual([...new Set(correctPositions.slice(0, 3))].sort(), [0, 1, 2], `${page.title} must distribute the first three answers across A, B, and C`);
  }
});

assert.deepEqual([...reviewFocusTypesSeen].sort(), ["grammar_circle", "read_and_check", "read_write_clues", "story_cloze", "word_path"], "Review worksheets must use all approved focus types");

const book1FirstReview = books.find((book) => book.id === "book-1")
  .units.find((unit) => unit.isReview && unit.reviewRange === "1–3");
book1FirstReview.lessons.forEach((lesson) => lesson.worksheet.pages.forEach((page) => page.items.forEach((item) => {
  assert.doesNotMatch(
    `${item.question || ""} ${item.prompt || ""} ${item.answer || ""} ${item.expectedAnswer || ""}`,
    /\b(?:we|they|them|their|these|those|parents|cousins)\b/i,
    "Book 1 Review 1–3 must not introduce plural-person grammar"
  );
})));

const book2Unit1 = books.find((book) => book.id === "book-2").units.find((unit) => unit.id === "unit-1");
assert.doesNotMatch(JSON.stringify(book2Unit1.passportSentences), /\b(?:dog|cat)\b/i, "Book 2 Unit 1 classroom pictures must not use unrelated animal prompts");
assert.match(JSON.stringify(book2Unit1.passportSentences), /Is there a television\?/, "Book 2 Unit 1 television picture must use a television question");

const book2Review13WithPictures = books.find((book) => book.id === "book-2")
  .units.find((unit) => unit.isReview && unit.reviewRange === "1–3");
const book2ReviewDay1Pages = book2Review13WithPictures.lessons[0].worksheet.pages;
const book2CountPage = book2ReviewDay1Pages.find((page) => page.type === "read_write_clues");
assert.ok(book2CountPage.items.every((item) => item.asset), "Book 2 Review 1–3 count writing needs a picture for every item");
assert.ok(book2CountPage.items.every((item) => !item.prompt.trim()), "Book 2 Review 1–3 count writing must not print answer words beside pictures");
const book2ContextPage = book2ReviewDay1Pages.find((page) => page.title === "Read, Look, and Answer");
assert.equal(book2ContextPage.type, "story_cloze", "Book 2 Review 1–3 needs a picture-supported context page");
assert.equal(book2ContextPage.introLines.length, 3, "Book 2 Review 1–3 context page needs a short three-sentence passage");
assert.equal(book2ContextPage.heroAssets.length, 3, "Book 2 Review 1–3 context page needs a visible picture strip");
assert.ok(book2ContextPage.items.every((item) => item.asset), "Book 2 Review 1–3 context questions need supporting pictures");

const book2FruitUnits = books.find((book) => book.id === "book-2").units
  .filter((unit) => ["unit-4", "unit-5"].includes(unit.id));
book2FruitUnits.forEach((unit) => {
  const day1AnswerPage = unit.lessons[0].worksheet.pages[0];
  const day1Answers = day1AnswerPage.items.map((item) => item.expectedAnswer);
  const day1Questions = day1AnswerPage.items.map((item) => item.prompt);
  assert.ok(day1Answers.some((answer) => /^Yes,/i.test(answer)), `${unit.id} must include positive fruit answers`);
  assert.ok(day1Answers.some((answer) => /^No,/i.test(answer)), `${unit.id} must include negative fruit answers`);
  assert.ok(day1Questions.some((question) => /^What are (?:these|those)\?/i.test(question)), `${unit.id} must include What are these/those questions`);
  assert.ok(day1Questions.some((question) => /^Are (?:these|those)\b/i.test(question)), `${unit.id} must include Are these/those questions`);

  const mixedPage = unit.lessons[0].worksheet.pages[3];
  assert.ok(mixedPage.items.some((item) => /^Fix the answer:/i.test(item.prompt)), `${unit.id} must include answer correction`);
  assert.ok(mixedPage.items.some((item) => /^Fix the question:/i.test(item.prompt)), `${unit.id} must include question correction`);
  assert.ok(mixedPage.items.some((item) => /^Put (?:the question|the answer) in order:/i.test(item.prompt)), `${unit.id} must include sentence reordering`);
  assert.ok(mixedPage.items.some((item) => /^Change to plural:/i.test(item.prompt)), `${unit.id} must include plural conversion`);
  assert.ok(mixedPage.items.some((item) => /^Change to singular:/i.test(item.prompt)), `${unit.id} must include singular conversion`);

  unit.lessons.slice(1).forEach((lesson) => {
    const writingPage = lesson.worksheet.pages.find((page) => ["template_picture_question", "template_guided_question", "template_independent_picture"].includes(page.type));
    assert.ok(writingPage, `${unit.id}/${lesson.id} must include a picture question-writing page`);
    const prompts = writingPage.items.map((item) => item.prompt).join(" ");
    assert.match(prompts, /\b(?:apples|bananas|oranges|peaches|strawberries|kiwis|mangoes|tomatoes|cherries|pears|watermelons|lemons|melons|grapes|papayas|guavas)\b/i, `${unit.id}/${lesson.id} must provide complete fruit answers for students to turn into questions`);
    const expectedQuestions = writingPage.items.map((item) => item.expectedAnswer);
    assert.ok(expectedQuestions.some((question) => /^What are (?:these|those)\?/i.test(question)), `${unit.id}/${lesson.id} must practise What questions`);
    assert.ok(expectedQuestions.some((question) => /^Are (?:these|those)\b/i.test(question)), `${unit.id}/${lesson.id} must practise Yes/No questions`);
  });
});

const book2FirstReview = books.find((book) => book.id === "book-2")
  .units.find((unit) => unit.isReview && unit.reviewRange === "1–3");
const book2ReviewWords = new Set(book2FirstReview.vocabulary.map((item) => String(item.word || item)));
const book2UsedReviewWords = new Set(book2FirstReview.lessons.flatMap((lesson) => lesson.worksheet.pages)
  .flatMap((page) => page.items).map((item) => item.asset?.word).filter(Boolean));
book2ReviewWords.forEach((word) => assert.ok(book2UsedReviewWords.has(word), `Book 2 Review 1–3 must use vocabulary word: ${word}`));
const book2Day4Words = book2FirstReview.lessons[3].worksheet.pages.flatMap((page) => page.items)
  .map((item) => item.asset?.word).filter(Boolean);
assert.equal(new Set(book2Day4Words).size, book2Day4Words.length, "Book 2 Review 1–3 Day 4 must not repeat vocabulary across worksheet pages");

const book3Unit4Day1 = books.find((book) => book.id === "book-3")
  .units.find((unit) => unit.id === "unit-4").lessons[0];
assert.equal(book3Unit4Day1.worksheet.pages.length, 5);
assert.deepEqual(book3Unit4Day1.worksheet.pages.map((page) => page.type), ["template_picture_answer", "matching", "multiple_choice", "template_fix_mistakes","lesson_workshop_1"]);
assert.deepEqual(book3Unit4Day1.worksheet.pages.map((p) => p.items.length+(p.extraPractice?.length||0)), [8,8,8,8,8]);
book3Unit4Day1.worksheet.pages.forEach((page, index) => {
  const markup = global.WorksheetComponents.studentPage(book3Unit4Day1, page, 0, 4);
  if (index === 0 || index === 3) assert.match(markup, /wb-locked-template/, `${page.type} must render the locked template class`);
  if (page.type === "matching") assert.match(markup, /wb-matching-section/, "Matching page must retain the matching layout");
  if (page.type === "multiple_choice") assert.match(markup, /wb-choice-section/, "Multiple-choice page must retain choice cards");
});
assert.doesNotMatch(JSON.stringify(book3Unit4Day1.worksheet.pages), /Ava/, "The replaced girl name must not remain in the lesson");
assert.match(JSON.stringify(book3Unit4Day1.worksheet.pages), /Lumi/, "Girl-name questions must use Lumi");

const book3Unit4Lessons = books.find((book) => book.id === "book-3")
  .units.find((unit) => unit.id === "unit-4").lessons;
const book3Unit4Vocabulary = books.find((book) => book.id === "book-3")
  .units.find((unit) => unit.id === "unit-4").vocabulary;
book3Unit4Vocabulary.forEach((item) => {
  assert.ok(item.image, `Book 3 Unit 4 ${item.word} must use the supplied picture`);
  assert.ok(require("node:fs").existsSync(path.join(root, item.image)), `${item.word} picture file must exist`);
});
const book3FirstFourUnits = books.find((book) => book.id === "book-3").units.slice(0, 4);
book3FirstFourUnits.flatMap((unit) => unit.vocabulary).forEach((item) => {
  assert.ok(item.image, `Book 3 Units 1-4 ${item.word} must have a picture`);
  assert.ok(require("node:fs").existsSync(path.join(root, item.image)), `Configured picture for ${item.word} must exist`);
});
book3FirstFourUnits.slice(0, 3).forEach((unit) => {
  assert.deepEqual(unit.lessons.map((lesson) => lesson.worksheet.pages[0].title), [
    "Look and Answer", "Make the Question", "Write Your Question", "Picture Question Challenge"
  ], `${unit.id} must build question-writing independence from Day 1 to Day 4`);
  unit.lessons.forEach((lesson) => {
    assert.ok(lesson.worksheet.pages.every((page) => page.items.length >= 3 && page.items.length <= 8), `${lesson.id} must keep a useful four-page workload without repeated filler`);
    assert.equal(lesson.worksheet.pages[0].layout, "locked_template", `${lesson.id} writing page must use the locked template`);
    assert.equal(lesson.worksheet.pages[3].layout, "locked_template", `${lesson.id} final writing page must use the locked template`);
    const hasDay4Chart = ["unit-1", "unit-3"].includes(unit.id) && lesson === unit.lessons[3];
    assert.equal(lesson.worksheet.pages[1].type, hasDay4Chart ? "use_information" : "matching", `${lesson.id} must retain its planned practice type`);
    const allowedChoiceType = unit.id === "unit-2" && lesson === unit.lessons[1]
      ? ["multiple_choice", "choose_next_line"]
      : ["multiple_choice"];
    assert.ok(allowedChoiceType.includes(lesson.worksheet.pages[2].type), `${lesson.id} must retain a choice-based task`);
  });
});
assert.equal(book3Unit4Lessons[1].worksheet.pages[0].title, "Make the Question", "Day 2 must begin independent question construction");
assert.equal(book3Unit4Lessons[2].worksheet.pages[0].title, "Write Your Question", "Day 3 must add mixed guided question writing");
assert.equal(book3Unit4Lessons[3].worksheet.pages[0].title, "Picture Question Challenge", "Day 4 must begin independent mixed production");
const promptsByDay = book3Unit4Lessons.map((lesson) => lesson.worksheet.pages
  .filter((page) => page.title !== "Mixed Question and Answer Review")
  .flatMap((page) => page.items.map((item) => item.prompt || item.left)));
promptsByDay.forEach((prompts, dayIndex) => {
  promptsByDay.slice(dayIndex + 1).forEach((laterPrompts, offset) => {
    const duplicates = [...new Set(prompts.filter((prompt) => laterPrompts.includes(prompt)))];
    assert.deepEqual(duplicates, [], `Book 3 Unit 4 Day ${dayIndex + 1} and Day ${dayIndex + offset + 2} must not reuse question prompts`);
  });
});
assert.doesNotMatch(JSON.stringify(book3Unit4Lessons), /Ava/, "Book 3 Unit 4 must use Lumi for the girl name across all days");

const book3Unit5 = books.find((book) => book.id === "book-3").units.find((unit) => unit.id === "unit-5");
assert.deepEqual(
  book3Unit5.lessons.map((lesson) => lesson.worksheet.pages[0].title),
  ["Look and Answer", "Choose and Write", "Look, Think, and Answer", "Build Complete Sentences"],
  "Book 3 Unit 5 must follow the workbook-style grammar progression"
);
const book3Unit5Day1Correction = book3Unit5.lessons[0].worksheet.pages[3];
assert.deepEqual(
  book3Unit5Day1Correction.items.slice(0, 5).map((item) => item.expectedAnswer),
  [
    "My little sister has three teeth.",
    "She doesn't have short legs.",
    "I don't have a big nose.",
    "Lumi doesn't have a big head.",
    "We have two arms."
  ],
  "Book 3 Unit 5 must practise the correction patterns from the workbook"
);
const book3Unit5Day2Unscramble = book3Unit5.lessons[1].worksheet.pages[3];
assert.ok(book3Unit5Day2Unscramble.items.some((item) => /^Who has\b/.test(item.expectedAnswer)), "Book 3 Unit 5 unscramble must include Who has questions");
assert.ok(book3Unit5Day2Unscramble.items.some((item) => /\b(?:don't|doesn't) have\b/.test(item.expectedAnswer)), "Book 3 Unit 5 unscramble must include negative sentences");
assert.ok(book3Unit5Day2Unscramble.items.some((item) => /\b(?:bunny|bicycle|popcorn|fish)\b/i.test(item.expectedAnswer)), "Book 3 Unit 5 unscramble must reuse vocabulary from Units 1–4");
assert.deepEqual(
  book3Unit5.lessons[0].worksheet.pages[3].items.map((item) => item.prompt)
    .filter((prompt) => book3Unit5.lessons[2].worksheet.pages[3].items.some((item) => item.prompt === prompt)),
  [],
  "Book 3 Unit 5 Day 1 and Day 3 correction prompts must not repeat"
);
const book3Unit5NewPages = book3Unit5.lessons.flatMap((lesson, lessonIndex) => lesson.worksheet.pages
  .filter((page, pageIndex) => !(lessonIndex === 3 && pageIndex === 3)));
book3Unit5NewPages.flatMap((page) => page.items).forEach((item) => {
  const completeAnswers = String(item.expectedAnswer || "").split(" → ");
  completeAnswers.filter((value) => /\?$/.test(value)).forEach((question) => {
    assert.match(question, /^Who has\b/, "Book 3 Unit 5 must keep Who has as its only question pattern");
  });
});
const book3Unit5Json = JSON.stringify(book3Unit5NewPages);
assert.match(book3Unit5Json, /\bteeth\b/, "Book 3 Unit 5 must practise tooth/teeth");
assert.match(book3Unit5Json, /\bfeet\b/, "Book 3 Unit 5 must practise foot/feet");
assert.match(book3Unit5Json, /\b(?:bunny|spider|fish|bicycle|popcorn|puzzle)\b/i, "Book 3 Unit 5 must spiral vocabulary from Units 1–4");

const book1 = books.find((book) => book.id === "book-1");
const book1Numbers = book1.units.find((unit) => unit.id === "unit-3").vocabulary;
assert.deepEqual(book1Numbers.map((item) => item.visual), ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], "Book 1 numbers must display as plain numerals");
book1.units.filter((unit) => ["unit-4", "unit-5", "unit-7", "unit-8", "unit-9"].includes(unit.id))
  .flatMap((unit) => unit.vocabulary).filter((item) => item.image).forEach((item) => {
    assert.ok(require("node:fs").existsSync(path.join(root, item.image)), `Book 1 icon for ${item.word} must exist`);
  });

const book3 = books.find((book) => book.id === "book-3");
book3.units.filter((unit) => ["unit-5", "unit-7", "unit-8", "unit-9"].includes(unit.id))
  .flatMap((unit) => unit.vocabulary).filter((item) => item.image).forEach((item) => {
    assert.ok(require("node:fs").existsSync(path.join(root, item.image)), `Book 3 icon for ${item.word} must exist`);
  });
const book3Days = book3.units.find((unit) => unit.id === "unit-8").vocabulary.filter((item) => /day$/i.test(item.word));
assert.deepEqual(book3Days.map((item) => item.visual), ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"], "Weekday prompts must show the Chinese weekday beside the question");

const indexHtml = require("node:fs").readFileSync(path.join(root, "index.html"), "utf8");
assert.doesNotMatch(indexHtml, /id="worksheet-word"/, "Player must not generate Word files dynamically");
assert.doesNotMatch(indexHtml, /worksheet-word-export\.js/, "Fixed Word files must be produced separately from the Player");
assert.match(indexHtml, /id="worksheet-shuffle"/, "Player must retain adjustable worksheet ordering");
assert.match(indexHtml, /id="worksheet-reset"/, "Player must retain adjustable worksheet reset controls");
const worksheetComponents = require("node:fs").readFileSync(path.join(root, "js", "worksheet-components.js"), "utf8");
assert.match(worksheetComponents, /wb-picture-count/, "Worksheet picture questions must display a quantity cue when the answer depends on a count");
assert.equal(JSON.stringify(global.CURRICULUM_BOOKS.map((book) =>
  book.units.map((unit) => unit.passportSentences || []))), passportSnapshot, "Passport sentences must remain unchanged");

const routeContext = {
  URL, URLSearchParams,
  document: { currentScript: { src: "https://example.com/english-teaching-player/js/routes.js" } },
  location: { pathname: "/english-teaching-player/", search: "", origin: "https://example.com" },
  history: { replaceState() {}, pushState() {} }
};
routeContext.window = routeContext;
vm.runInNewContext(require("node:fs").readFileSync(path.join(root, "js/routes.js"), "utf8"), routeContext);
assert.equal(routeContext.LessonRoutes.pathFor("book-1", "unit-2", 4), "/english-teaching-player/book1/unit2/day4/");
assert.equal(routeContext.LessonRoutes.pathFor("book-3", "unit-10", 1), "/english-teaching-player/book3/unit10/day1/");
assert.equal(routeContext.LessonRoutes.pathFor("book-3", "unit-13", 5), "/english-teaching-player/book3/unit13/day5/");
assert.deepEqual({ ...routeContext.LessonRoutes.parse("/english-teaching-player/book2/unit9/day3/") }, { bookId: "book-2", unitId: "unit-9", day: 3 });
assert.equal(routeContext.LessonRoutes.phonicsPathFor("sio2", "unit1"), "/english-teaching-player/phonics/sio2/unit1/");
assert.deepEqual(
  { ...routeContext.LessonRoutes.parse("/english-teaching-player/phonics/sio2/unit1/") },
  { phonics: true, courseId: "sio2", phonicsUnitId: "unit1", bookId: "", unitId: "", day: 0 }
);
assert.equal(routeContext.LessonRoutes.literacyPathFor("book1", "unit4"), "/english-teaching-player/literacy/book1/unit4/");
assert.deepEqual(
  { ...routeContext.LessonRoutes.parse("/english-teaching-player/literacy/book1/unit4/") },
  { literacy: true, literacyBookId: "book-1", literacyUnitId: "unit-4", bookId: "", unitId: "", day: 0 }
);

const book2Unit1Day1 = books.find((book) => book.id === "book-2")
  .units.find((unit) => unit.id === "unit-1").lessons[0].worksheet.pages[0];
assert.ok(book2Unit1Day1.items.some((item) => item.prompt === "What is it?"), "Book 2 Unit 1 Day 1 must include a What question");
assert.ok(book2Unit1Day1.items.some((item) => /^No, there is not\./.test(item.expectedAnswer)), "Book 2 Unit 1 Day 1 must include a negative answer");
assert.ok(book2Unit1Day1.items.some((item) => /^Yes, there is\./.test(item.expectedAnswer)), "Book 2 Unit 1 Day 1 must include a positive answer");
const removedWorksheetTitles = new Set(["Complete the Sentence", "Picture Sentence Writing", "Picture: True or False"]);
books.flatMap((book) => book.units).flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .forEach((page) => assert.ok(!removedWorksheetTitles.has(page.title), `${page.title} must be removed from worksheets`));

const questionWritingTypes = new Set([
  "write_question",
  "template_picture_question",
  "template_guided_question",
  "template_independent_picture",
  "template_final_output"
]);
const questionWritingPages = books.flatMap((book) => book.units).flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => questionWritingTypes.has(page.type)
    && page.items.length > 0
    && page.items.every((item) => /\?$/.test(String(item.expectedAnswer || "").trim())));
questionWritingPages.forEach((page) => {
  assert.equal(page.instruction, "Read each answer. Write the matching question.", `${page.title} must tell students to build a question from an answer`);
  page.items.forEach((item) => {
    assert.doesNotMatch(item.prompt, /^(?:Answer:|Look at|Write (?:a|the)|Use )/i, `${page.title} items must show only the given answer, without a direction cue`);
    assert.match(item.prompt, /[.!?]$/, `${page.title} must provide a complete answer sentence`);
  });
});

const situationResponsePages = books.flatMap((book) => book.units).flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "template_situation_response");
situationResponsePages.forEach((page) => {
  assert.equal(page.showPictures, true, `${page.title} must display the picture needed to judge the response`);
  assert.ok(page.items.every((item) => item.asset?.image || item.asset?.sprite?.src || item.asset?.visual), `${page.title} must give every situation a visible picture`);
});

const comprehensionPages = books.flatMap((book) => book.units).flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "reading_comprehension");
comprehensionPages.forEach((page) => {
  const prompts = page.items.map((item) => item.prompt).join(" ");
  assert.doesNotMatch(prompts, /Who asks the questions|What is .* first question|What is .* second answer/i, `${page.title} must ask about the passage content, not ask students to copy dialogue labels`);
});
book2FruitUnits.flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "reading_comprehension")
  .forEach((page) => {
    assert.ok(page.passageLines.length >= 3 && page.passageLines.length <= 4, "Book 2 fruit reading must use three to four short sentences");
    assert.ok((page.heroAssets || []).length >= 2, "Fruit reading must display the fruit used by the passage");
    assert.ok(page.items.some((item) => /^What are these\?/i.test(item.prompt)), "Fruit reading must ask a direct these question");
    assert.ok(page.items.some((item) => /^What are those\?/i.test(item.prompt)), "Fruit reading must ask a direct those question");
    assert.doesNotMatch(JSON.stringify(page), /\bnear\b|\bfar\b/i, "Book 2 fruit reading must not use untaught near/far language");
    assert.doesNotMatch(JSON.stringify(page), /identify|agree|infer|why|how do you know/i, "Book 2 fruit reading must not use advanced inference or explanation language");
  });

const mixedLanguagePages = books.flatMap((book) => book.units)
  .filter((unit) => !unit.isReview)
  .flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "template_fix_mistakes");
mixedLanguagePages.forEach((page) => {
  const directions = new Set(page.items.map((item) => item.prompt.split(":")[0]));
  assert.ok(directions.size >= Math.min(3, page.items.length), `${page.title} must mix its available correction or reordering task types`);
  page.items.forEach((item) => {
    if (/^Fix (?:the answer|the question):/i.test(item.prompt)) {
      assert.notEqual(item.prompt.split(":").slice(1).join(":").trim(), item.expectedAnswer, `${page.title} correction prompt must contain a real error`);
    }
    if (/^Put (?:the answer|the question) in order:/i.test(item.prompt)) {
      assert.match(item.prompt, /\//, `${page.title} reorder prompt must visibly scramble the words`);
    }
  });
});

const representativeTypes = [
  "choose_next_line",
  "put_dialogue_in_order",
  "read_find_mistake",
  "use_information",
  "change_one_part",
  "which_sentence_not_fit",
  "complete_information"
];
const representativePages = books.flatMap((book) => book.units)
  .flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => representativeTypes.includes(page.type) && page !== abilityDialogue && !page.pictureTable);
assert.deepEqual(
  representativePages.map((page) => page.type).sort(),
  [...representativeTypes].sort(),
  "Each new grammar-fit question type must appear once as a representative example, not as a bulk rollout"
);
const representativePage = (bookId, unitId, day, type) => books.find((book) => book.id === bookId)
  .units.find((unit) => unit.id === unitId).lessons[day - 1].worksheet.pages.find((page) => page.type === type);

const identityFit = representativePage("book-1", "unit-1", 2, "which_sentence_not_fit");
assert.ok(identityFit.items.every((item) => item.situationLines.length >= 2 && item.choices.includes(item.expectedAnswer)), "Identity context questions must use multiple clues and one answer that does not fit");

const ageFit = representativePage("book-1", "unit-3", 2, "complete_information");
assert.ok(ageFit.dialogueLines.length >= 4 && ageFit.cards.every((card) => card.fields.some((field) => field.label === "Age")), "Age practice must extract information from one continuous conversation into profile cards");

const colorFit = representativePage("book-1", "unit-6", 2, "put_dialogue_in_order");
assert.ok(colorFit.items.every((item) => item.lines.length >= 3 && item.lines.length <= 5), "Color dialogue ordering must use three to five connected lines");

const likesFit = representativePage("book-3", "unit-2", 2, "choose_next_line");
assert.ok(likesFit.items.every((item) => item.contextLines.length >= 2 && item.choices.includes(item.expectedAnswer)), "Do/does next-line questions must depend on at least two previous dialogue lines");

const hasFit = representativePage("book-3", "unit-5", 3, "read_find_mistake");
assert.ok(hasFit.items.every((item) => item.dialogueLines.length >= 3 && /\bhas\b/.test(item.expectedAnswer)), "Has/have corrections must be embedded in a short dialogue");

const thereIsFit = representativePage("book-2", "unit-1", 4, "use_information");
assert.ok(thereIsFit.information.length >= 4 && thereIsFit.items.every((item) => /^Is there\b/.test(item.prompt)), "There is practice must use one shared classroom information set");

const agreementFit = representativePage("book-2", "unit-2", 3, "change_one_part");
assert.ok(agreementFit.items.every((item) => item.source !== item.expectedAnswer && /\b(?:is|are)\b/i.test(item.expectedAnswer)), "Change One Part must require meaningful singular/plural agreement changes");
representativePages.forEach((page) => {
  assert.ok(page.items.every((item) => item.expectedAnswer), `${page.title} must have a judgeable teacher answer`);
});

books.flatMap((book) => book.units).flatMap((unit) => unit.lessons)
  .flatMap((lesson) => lesson.worksheet.pages)
  .filter((page) => page.type === "template_mixed_correction")
  .forEach((page) => page.items.forEach((item) => {
    const normalize = (value) => String(value).replace(/\s+([?.!,])/g, "$1").trim().toLowerCase();
    assert.notEqual(normalize(item.prompt), normalize(item.expectedAnswer), `${page.title} must contain a real grammar error, not spacing only`);
  }));

[
  ["book-1", "unit-4"],
  ["book-2", "unit-2"],
  ["book-2", "unit-6"]
].forEach(([bookId, unitId]) => {
  const page = books.find((book) => book.id === bookId).units.find((unit) => unit.id === unitId).lessons[0].worksheet.pages[0];
  const answers = page.items.map((item) => item.expectedAnswer);
  assert.ok(answers.some((answer) => /^Yes,/i.test(answer)), `${bookId}/${unitId} must include a positive answer`);
  assert.ok(answers.some((answer) => /^No,/i.test(answer)), `${bookId}/${unitId} must include a negative answer`);
});

const phonicsContext = { window: {} };
vm.runInNewContext(require("node:fs").readFileSync(path.join(root, "data/phonics-data.js"), "utf8"), phonicsContext);
const phonicsUnit = phonicsContext.window.PHONICS_COURSES[0].units[0];
assert.equal(phonicsContext.window.PHONICS_COURSES[0].units.length, 12, "Sound It Out 2 must expose all 12 units");
assert.equal(phonicsUnit.title, "Long a");
assert.deepEqual(Array.from(phonicsUnit.patterns, (pattern) => pattern.display), ["A space E", "A-I", "A-Y", "E-I-G-H"]);
assert.deepEqual(Array.from(phonicsUnit.words.filter((word) => word.core), (word) => word.word), ["cape", "late", "nail", "rain", "hay", "ray", "eight", "weigh"]);
assert.ok(phonicsUnit.words.every((word) => Object.hasOwn(word, "audio")), "Every phonics word must expose an audio field");
assert.equal(phonicsContext.window.PHONICS_COURSES[0].units[4].title, "Long u");
assert.deepEqual(Array.from(phonicsContext.window.PHONICS_COURSES[0].units[8].patterns, (pattern) => pattern.id), ["er", "ir", "ur"]);
assert.deepEqual(Array.from(phonicsContext.window.PHONICS_COURSES[0].units[11].words.filter((word) => word.core), (word) => word.word), ["ghee", "ghost", "cough", "laugh", "phone", "photo", "dolphin", "graph"]);
assert.ok(phonicsContext.window.PHONICS_COURSES[0].units.every((item) => item.words.every((word) => Object.hasOwn(word, "audio"))), "Every SIO2 word must expose an audio field");
assert.match(indexHtml, /id="phonics-view"/, "The phonics student view must be mounted in the existing SPA");
assert.match(indexHtml, /js\/phonics-practice\.js/, "The reusable phonics activity engine must load");

const literacyContext = { window: {} };
vm.runInNewContext(require("node:fs").readFileSync(path.join(root, "data/literacy-data.js"), "utf8"), literacyContext);
const literacyBank = literacyContext.window.LITERACY_BANKS[0];
assert.equal(literacyBank.id, "book1-unit4");
assert.ok(literacyBank.questions.length >= 10, "The literacy demo bank must contain at least 10 reusable question groups");
assert.ok(literacyBank.questions.some((question) => question.type === "reading" && question.questions.length >= 2), "The literacy bank must support reading sets with subquestions");
assert.ok(literacyBank.questions.some((question) => question.image), "The literacy bank must support picture-plus-context questions");
literacyBank.questions.filter((question) => question.image).forEach((question) => {
  assert.ok(require("node:fs").existsSync(path.join(root, question.image)), `Literacy image must exist: ${question.image}`);
});
assert.ok(literacyBank.questions.every((question) => question.type === "reading" || (Array.isArray(question.choices) && Number.isInteger(question.answer))), "Every standalone literacy question must expose choices and an answer index");
assert.match(indexHtml, /id="literacy-view"/, "The literacy practice view must be mounted in the existing SPA");
assert.match(indexHtml, /js\/literacy-practice\.js/, "The reusable LiteracyQuestion engine must load");

console.log("Smoke tests passed: catalog, review day structure, worksheets, Passport integrity, activities, routes, phonics, and literacy data.");
