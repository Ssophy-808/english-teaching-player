(function () {
  "use strict";

  const reading = (title, skill, lines, questions, heroWords = []) => ({
    title, skill, lines, questions, heroWords
  });

  const schoolObjects = ["book", "pen", "pencil", "ruler", "eraser", "pencil case", "school bag", "desk", "chair"];
  const schoolColors = ["red", "yellow", "green", "blue", "pink", "black", "white", "brown", "orange", "purple"];

  // Supplemental choices use taught grammar, not generic filler prompts.
  const choicePractice = (rows) => rows.map(([prompt, correct, wrong1, wrong2]) => ({
    prompt, expectedAnswer: correct, choices: [correct, wrong1, wrong2]
  }));

  const pictureChart = (pageIndex, title, skill, columns, people, questions) => ({
    pageIndex,
    page: {
      type: "use_information", layout: "locked_template", title,
      instruction: "Look at the chart. Write a complete answer.",
      skill,
      pictureTable: { columns, rows: people.map(([name, checked]) => ({ name, checked })) },
      items: questions.map(([prompt, expectedAnswer]) => ({ prompt, expectedAnswer }))
    }
  });

  function schoolColorPair(row, col, { open = false, possessive = false, contrast } = {}) {
    const objectWord = schoolObjects[row];
    const word = schoolColors[col];
    const sprite = { src: "assets/images/book1/unit6/color-school-grid.svg", cols: schoolColors.length, rows: schoolObjects.length, col, row };
    const shared = { sprite, objectWord };
    if (open) return { ...shared, question: `What color is the ${objectWord}?`, answer: `It is ${word}.` };
    const questionSubject = `${possessive ? "your" : "the"} ${objectWord}`;
    const answerSubject = `${possessive ? "my" : "the"} ${objectWord}`;
    const askedColor = contrast || word;
    return {
      ...shared,
      question: `Is ${questionSubject} ${askedColor}?`,
      answer: `${askedColor === word ? "Yes" : "No"}, ${answerSubject} is ${word}.`
    };
  }

  const readAndCheck = (pageIndex, rows) => ({
    pageIndex,
    page: {
      type: "read_and_check", layout: "locked_template", title: "Read and Check",
      instruction: "Read and check the words that complete each sentence.",
      skill: "has / have · do / does · want",
      items: rows.map(([fragments, prompt, correct]) => ({
        fragments, prompt, expectedAnswer: fragments[correct] + " " + prompt
      }))
    }
  });

  window.UNIT_PACKS = {
    ...(window.UNIT_PACKS || {}),
    "book-3/unit-11": {
      worksheetExtensions: {
        1: readAndCheck(0, [
          [["I", "She"], "have a bicycle.", 0],
          [["They", "He"], "has big eyes.", 1],
          [["Does he", "Do he"], "want a computer?", 0],
          [["She have", "She has"], "dark hair.", 1],
          [["We", "Ludi"], "don't have curly hair.", 0],
          [["Does you", "Do you"], "have long hair?", 1],
          [["Lumi wants", "Lumi want"], "a new bicycle.", 0],
          [["They has", "They have"], "small ears.", 1]
        ]),
        2: readAndCheck(3, [
              [["Lumi", "Lumi and Ludi"], "has two bicycles.", 0],
              [["Ludi", "Ludi and I"], "don't have long hair.", 1],
              [["Do Lumi", "Does Lumi"], "want a new computer?", 1],
              [["They", "He"], "have two big ears.", 0],
              [["Lumi and Ludi", "Ludi"], "doesn't have white teeth.", 1],
              [["Does he have", "Does he has"], "short curly hair?", 0],
              [["They want", "They wants"], "a new bicycle.", 0],
              [["Does she has", "Does she have"], "a small mouth?", 1]
        ]),
        3: readAndCheck(3, [
          [["Lumi and I", "Lumi"], "has straight hair.", 1],
          [["Do they want", "Do they wants"], "a new computer?", 0],
          [["She doesn't have", "She doesn't has"], "big feet.", 0],
          [["Do they", "Does he"], "want a bicycle? Yes, he does.", 1],
          [["Who have", "Who has"], "long blond hair?", 1],
          [["Ludi and I", "Ludi"], "have small feet.", 0],
          [["Does she", "Do they"], "have a computer? Yes, they do.", 1],
          [["Ludi wants", "Ludi want"], "a computer.", 0]
        ]),
        4: readAndCheck(0, [
          [["Does Lumi", "Do Lumi and Ludi"], "have blond hair? Yes, they do.", 1],
          [["She", "They"], "doesn't want a computer.", 0],
          [["Does he", "Do you"], "have big eyes? Yes, I do.", 1],
          [["Ludi doesn't", "Ludi don't"], "have straight hair.", 0],
          [["Does Lumi", "Do Lumi and Ludi"], "have curly hair? No, she doesn't.", 0],
          [["They has", "They have"], "white teeth.", 1],
          [["I want", "I wants"], "a new computer.", 0],
          [["She", "Lumi and I"], "don't have dark hair.", 1]
        ])
      }
    },
    "book-3/unit-1": {
      worksheetExtensions: { 4: pictureChart(1, "What Do They Like?", "like · compare two people's choices",
        ["birds", "frogs", "puppies", "fish", "bunnies", "turtles"],
        [
          ["Lumi", ["birds", "puppies"]],
          ["Ludi", ["birds", "fish"]],
          ["Nova", ["frogs", "bunnies", "turtles"]],
          ["Milo", ["puppies", "turtles"]]
        ], [
          ["What do you like, Lumi?", "I like birds and puppies."],
          ["Do Nova and Milo like turtles?", "Yes, they do."],
          ["Do Lumi and Milo like fish?", "No, they don't."],
          ["Do Lumi and Milo like puppies?", "Yes, they like puppies."],
          ["What do you like, Ludi?","I like birds and fish."],
          ["Do you like frogs, Lumi?","No, I don't like frogs."],
          ["What do you like, Milo?","I like puppies and turtles."],
          ["Do you like bunnies, Nova?","Yes, I like bunnies."]
        ]) },
      choicePractice: choicePractice([
      ["She ___ birds.", "likes", "like", "liking"],
      ["___ your friends like fish?", "Do", "Does", "Is"],
      ["Ludi doesn't ___ spiders.", "like", "likes", "liking"],
      ["Do they like turtles? Yes, they ___.", "do", "does", "are"],
      ["What ___ Lumi like?", "does", "do", "are"],
      ["We ___ like hamsters.", "don't", "doesn't", "isn't"]
    ]) },
    "book-3/unit-2": { choicePractice: choicePractice([
      ["___ Lumi like pizza?", "Does", "Do", "Is"],
      ["He likes ___ hamburger.", "a", "an", "any"],
      ["Does Ludi like salad? No, he ___.", "doesn't", "don't", "isn't"],
      ["What ___ you like?", "do", "does", "is"],
      ["She doesn't ___ french fries.", "like", "likes", "liking"],
      ["Lumi ___ chicken nuggets.", "likes", "like", "liking"]
    ]) },
    "book-3/unit-3": {
      worksheetExtensions: { 4: pictureChart(1, "Who Wants Ice Cream?", "want / wants · some / any",
        ["milk", "bread", "cookies", "ice cream", "juice", "popcorn"],
        [
          ["Lumi", ["juice", "cookies"]],
          ["Ludi", ["juice", "popcorn"]],
          ["Nova", ["milk", "bread"]],
          ["Milo", ["milk", "ice cream", "cookies"]]
        ], [
          ["Do Lumi and Ludi want some juice?", "Yes, they do."],
          ["Does Ludi want some milk?", "No, he doesn't."],
          ["Does Lumi want some cookies?", "Yes, she does."],
          ["Who wants ice cream?", "Milo wants some ice cream."],
          ["What does Nova want?","She wants some milk and bread."],
          ["Who wants popcorn?","Ludi wants some popcorn."],
          ["Do Nova and Milo want any milk?","Yes, they want some milk."],
          ["What do you want, Lumi?","I want some juice and cookies."]
        ]) },
      choicePractice: choicePractice([
      ["Ludi ___ some milk.", "wants", "want", "wanting"],
      ["___ you want some bread?", "Do", "Does", "Is"],
      ["She doesn't ___ any tea.", "want", "wants", "wanting"],
      ["Does Lumi want juice? Yes, she ___.", "does", "do", "is"],
      ["He ___ want any popcorn.", "doesn't", "don't", "isn't"],
      ["I want ___ cookies.", "some", "a", "an"]
    ]) },
    "book-3/unit-5": { choicePractice: choicePractice([
      ["Who ___ a small mouth?", "has", "have", "having"],
      ["The boy has one ___.", "tooth", "teeth", "toothes"],
      ["They have two ___.", "feet", "foot", "foots"],
      ["___ she have long legs?", "Does", "Do", "Is"],
      ["Do you have two hands? Yes, I ___.", "do", "does", "am"],
      ["The bunny doesn't ___ short ears.", "have", "has", "having"]
    ]) },
    "book-1/unit-6": {
      useWorksheetPictureQuestions: true,
      dialogueOrder: [
        { lines: ["A. It is yellow.", "B. Is your book green?", "C. What color is it?", "D. No, it is not."], expectedAnswer: "B → D → C → A" },
        { lines: ["A. Is the pen blue?", "B. It is a pen.", "C. Yes, it is blue.", "D. What is it?"], expectedAnswer: "D → B → A → C" },
        { lines: ["A. Is it a ruler?", "B. What color is the pencil?", "C. No, it is a pencil.", "D. It is green."], expectedAnswer: "A → C → B → D" },
        { lines: ["A. Yes, it is an eraser.", "B. It is pink.", "C. Is it an eraser?", "D. What color is the eraser?"], expectedAnswer: "C → A → D → B" },
        { lines:["A. No, my bag is brown.","B. Is your bag black?","C. It is my school bag.","D. What is that?"],expectedAnswer:"D → C → B → A" },
        { lines:["A. Is your chair white?","B. What color is it?","C. It is orange.","D. No, it is not."],expectedAnswer:"A → D → B → C" },
        { lines:["A. What color is your pencil case?","B. What is this?","C. It is my pencil case.","D. It is purple."],expectedAnswer:"B → C → A → D" },
        { lines:["A. It is red.","B. No, it is my desk.","C. What color is your desk?","D. Is that your chair?"],expectedAnswer:"D → B → C → A" }
      ],
      pairForVocabulary(word, index, day, vocabulary) {
        const col = schoolColors.indexOf(word);
        if (col < 0) return null;
        const contrast = day === 1 ? vocabulary[({ 2: 4, 4: 6, 6: 2 })[index]] : null;
        return schoolColorPair((index + day - 1) % schoolObjects.length, col, {
          open: index === 0, possessive: index % 3 === 1, contrast
        });
      },
      customPictureQuestions() {
        return schoolObjects.flatMap((objectWord, row) => schoolColors.map((word, col) => {
          const variant = (row + col) % 5;
          const pair = schoolColorPair(row, col, {
            open: variant === 0,
            possessive: variant === 1 || variant === 3,
            contrast: variant === 3 || variant === 4 ? schoolColors[(col + 3) % schoolColors.length] : null
          });
          return { prompt: pair.question, expectedAnswer: pair.answer, asset: { word, objectWord, sprite: pair.sprite } };
        }));
      }
    },
    "book-2/unit-1": { reading: reading("Mia's Classroom", "There is / There is not", [
      "This is Mia's classroom.",
      "There is a door and a fan.",
      "There is a television.",
      "There is not a telephone."
    ], [
      { q: "Is there a door?", a: "Yes, there is." },
      { q: "Is there a fan?", a: "Yes, there is." },
      { q: "Is there a television?", a: "Yes, there is." },
      { q: "Is there a telephone?", a: "No, there is not." }
    ], ["door", "fan", "television", "telephone"]) },
    "book-2/unit-2": { reading: reading("Things in the Room", "There are / Are there", [
      "There are eleven books.",
      "There are fifteen pens.",
      "There are twelve rulers.",
      "There are not twenty erasers."
    ], [
      { q: "Are there eleven books?", a: "Yes, there are." },
      { q: "Are there fifteen pens?", a: "Yes, there are." },
      { q: "Are there twelve rulers?", a: "Yes, there are." },
      { q: "Are there twenty erasers?", a: "No, there are not." }
    ]) },
    "book-2/unit-3": { reading: reading("The Toy Room", "How many / There is / There are", [
      "There is one ball.",
      "There are five yo-yos.",
      "There are ten blocks.",
      "There is one teddy bear."
    ], [
      { q: "How many balls are there?", a: "There is one ball." },
      { q: "How many yo-yos are there?", a: "There are five yo-yos." },
      { q: "How many blocks are there?", a: "There are ten blocks." },
      { q: "How many teddy bears are there?", a: "There is one teddy bear." }
    ], ["ball", "yo-yo", "blocks", "teddy bear"]) },
    "book-2/unit-4": { reading: reading("Fruit Time", "these / those", [
      "These are bananas and pears.",
      "Those are guavas and watermelons.",
      "What are these?",
      "They are bananas and pears."
    ], [
      { q: "What are these?", a: "They are bananas and pears." },
      { q: "What are those?", a: "They are guavas and watermelons." },
      { q: "Are these guavas?", a: "No, they are not." },
      { q: "Are those watermelons?", a: "Yes, they are." }
    ], ["banana", "pear", "guava", "watermelon"]) },
    "book-2/unit-5": { reading: reading("More Fruit", "Are these / Are those", [
      "These are oranges and peaches.",
      "Those are kiwis and mangoes.",
      "Are these tomatoes?",
      "No, they are not."
    ], [
      { q: "What are these?", a: "They are oranges and peaches." },
      { q: "What are those?", a: "They are kiwis and mangoes." },
      { q: "Are these tomatoes?", a: "No, they are not." },
      { q: "Are those mangoes?", a: "Yes, they are." }
    ], ["orange", "peach", "kiwi", "mango", "tomato"]) },
    "book-2/unit-6": {
      modalBe: true,
      workshopSentences: [
        "I am happy.", "My sister is happy.", "We are students.", "They are tired.",
        "He is my brother.", "Are you a student?", "Is she your teacher?",
        "My brother is tired.", "I can read and write.", "Lumi and Ludi can sing."
      ],
      worksheetExtensions: {
        2: {
          pageIndex: 3,
          page: {
            type: "template_question_order", layout: "locked_template",
            title: "Build the Question",
            instruction: "Put the words in order. Write the complete question.",
            skill: "can · family, names and plural subjects",
            items: [
              { expectedAnswer: "Can your sister sing?", asset: { image: "assets/images/book2/unit6/sing.jpeg" } },
              { expectedAnswer: "Can the two boys swim?", asset: { image: "assets/images/book2/unit6/swim.jpeg" } },
              { expectedAnswer: "Can your brother type?", asset: { image: "assets/images/book2/unit6/type.jpeg" } },
              { orderChunks: ["Can", "Lumi and Ludi", "dance"], expectedAnswer: "Can Lumi and Ludi dance?", asset: { image: "assets/images/book2/unit6/dance.jpeg" } },
              { expectedAnswer: "Can the teacher write?", asset: { image: "assets/images/book2/unit6/write.jpeg" } },
              { orderChunks: ["Can", "your", "mom and dad", "read"], expectedAnswer: "Can your mom and dad read?", asset: { image: "assets/images/book2/unit6/read.jpeg" } }
            ]
          }
        },
        3: [{
          pageIndex: 1,
          page: {
            type: "choose_next_line", layout: "locked_template",
            title: "Choose the Next Line",
            instruction: "Read the conversation. Circle the best next line.",
            skill: "can / can't · subject and meaning",
            items: [
              {
                contextLines: ["Lumi: I can jump, but I can't swim.", "Ludi: Can Lumi swim?"],
                choices: ["No, she can't.", "Yes, she can.", "No, he can't."],
                expectedAnswer: "No, she can't."
              },
              {
                contextLines: ["Goody: I can read, but I can't write.", "Lumi: Can Goody read?"],
                choices: ["Yes, I can.", "Yes, he can.", "No, he can't."],
                expectedAnswer: "Yes, he can."
              },
              {
                contextLines: ["Lumi: I can sing.", "Ludi: I can sing, too.", "Goody: Can they sing?"],
                choices: ["Yes, she can.", "No, they can't.", "Yes, they can."],
                expectedAnswer: "Yes, they can."
              },
              {
                contextLines: ["Ludi: I can type, but I can't dance.", "Lumi: Can you dance?"],
                choices: ["No, he can't.", "No, I can't.", "Yes, I can."],
                expectedAnswer: "No, I can't."
              },
              {
                contextLines: ["Lumi and Ludi: We can jump, but we can't type.", "Goody: Can you type?"],
                choices: ["No, we can't.", "Yes, we can.", "No, I can't."],
                expectedAnswer: "No, we can't."
              },
              {
                contextLines: ["Lumi: I can't run, but I can write.", "Ludi: Can you write?"],
                choices: ["Yes, she can.", "No, I can't.", "Yes, I can."],
                expectedAnswer: "Yes, I can."
              },
              { contextLines:["Mia: I can read. I can't dance.","Lumi: What can you do, Mia?"],choices:["I can read.","I can dance.","She can dance."],expectedAnswer:"I can read." },
              { contextLines:["Goody: I can swim.","Ludi: I can swim, too.","Lumi: What can you do together?"],choices:["He can swim.","We can swim.","I can't swim."],expectedAnswer:"We can swim." }
            ]
          }
        }, {
          pageIndex: 2,
          page: {
            type: "template_mixed_correction", layout: "locked_template",
            title: "Fix the Questions",
            instruction: "Find the mistake. Rewrite each question correctly.",
            skill: "can · question order and base verbs",
            items: [
              ["Goody can jump?", "Can Goody jump?", "jump.jpg"],
              ["Are she happy?", "Is she happy?", null],
              ["Can you two to swim?", "Can you two swim?", "swim.jpeg"],
              ["Is you and Goody tired?", "Are you and Goody tired?", null],
              ["Can write they?", "Can they write?", "write.jpeg"],
              ["Are we read and type?", "Can we read and type?", "type.jpeg"]
            ].map(([prompt, expectedAnswer, image]) => ({
              prompt, expectedAnswer, asset: image ? { image: `assets/images/book2/unit6/${image}` } : undefined
            }))
          }
        }],
        4: {
          pageIndex: 2,
          page: {
            type: "use_information", layout: "locked_template",
            title: "Read and Compare",
            instruction: "Look at the chart. Write a complete answer.",
            skill: "can / can't · compare two people",
            informationTitle: "Lumi and Ludi",
            pictureTable: {
              columns: ["jump", "read", "write", "type", "dance", "sing", "run", "swim"],
              rows: [
                { name: "Lumi", can: ["jump", "read", "write", "sing", "swim"] },
                { name: "Ludi", can: ["read", "type", "dance", "run"] },
                { name: "Goody", can: ["jump", "dance", "run", "swim"] },
                { name: "Mia", can: ["read", "write", "type", "sing"] }
              ]
            },
            items: [
              { prompt: "Can Lumi and Ludi read?", expectedAnswer: "Yes, they can." },
              { prompt: "Can Goody and Mia swim?", expectedAnswer: "No, they can't." },
              { prompt: "Can Lumi read and sing?", expectedAnswer: "Yes, she can." },
              { prompt: "Can Ludi type and swim?", expectedAnswer: "No, he can't." },
              { prompt: "Who can type and sing?", expectedAnswer: "Mia can type and sing." },
              { prompt: "Who can jump and sing?", expectedAnswer: "Lumi can jump and sing." },
              { prompt: "Who can dance and swim?", expectedAnswer: "Goody can dance and swim." },
              { prompt: "Who can read and dance?", expectedAnswer: "Ludi can read and dance." }
            ]
          }
        }
      },
      reading: reading("Lumi and Ludi", "am / is / are · can + action", [
      "Lumi and Ludi are students.",
      "Lumi can sing and dance.",
      "Ludi can dance, too.",
      "They are happy."
    ], [
      { q: "Are Lumi and Ludi teachers?", a: "No, they are students." },
      { q: "What can Lumi do?", a: "She can sing and dance." },
      { q: "Can Ludi dance?", a: "Yes, he can." },
      { q: "Are the students happy?", a: "Yes, they are." }
    ], ["dance","sing"]) },
    "book-2/unit-7": {
      pictureQuestionAnswers: true,
      pairForVocabulary(word) {
        const scenes = {
          on: ["Where is the book?", "It is on the desk."],
          in: ["Is the pencil in the pencil case?", "Yes, it is in the pencil case."],
          under: ["Is the book under the desk?", "Yes, it is under the desk."],
          behind: ["Where is the boy?", "He is behind the chair."],
          "in front of": ["Where is the girl?", "She is in front of the table."],
          between: ["Where is the ball?", "It is between the chairs."],
          "next to": ["Where is the chair?", "It is next to the desk."],
          near: ["Where is the desk?", "It is near the ball."]
        };
        const scene = scenes[word];
        const col = ({ in: 0, between: 1, near: 2 })[word];
        const sprite = Number.isInteger(col)
          ? { src: "assets/images/book2/unit7/worksheet-scenes.svg", cols: 3, rows: 1, col, row: 0 }
          : undefined;
        return scene && { question: scene[0], answer: scene[1], sprite };
      },
      reading: reading("Where Are the Things?", "where / place words", [
      "My book is under the desk.",
      "My pen is on the table.",
      "Goody is behind the door.",
      "The ball is next to Goody."
    ], [
      { q: "Where is my book?", a: "It is under the desk." },
      { q: "Where is my pen?", a: "It is on the table." },
      { q: "Where is Goody?", a: "He is behind the door." },
      { q: "Where is the ball?", a: "It is next to Goody." }
    ]) },
    "book-2/unit-8": { reading: reading("Where Is Everyone?", "where / rooms", [
      "Lumi is in the bedroom.",
      "Ludi is in the kitchen.",
      "His father is in the garden.",
      "Goody is in the yard."
    ], [
      { q: "Where is Lumi?", a: "She is in the bedroom." },
      { q: "Where is Ludi?", a: "He is in the kitchen." },
      { q: "Where is his father?", a: "He is in the garden." },
      { q: "Where is Goody?", a: "He is in the yard." }
    ], ["bedroom", "kitchen", "garden", "yard"]) },
    "book-2/unit-9": { reading: reading("Animals We Like", "like / don't like", [
      "Lumi says, “I like tigers.”",
      "Ludi says, “I like lions.”",
      "They like zebras, too.",
      "They don't like snakes."
    ], [
      { q: "Do they like zebras?", a: "Yes, they do." },
      { q: "Do they like snakes?", a: "No, they don't." }
    ], ["tiger", "lion", "zebra", "snake"]) },
    "book-3/unit-6": {
      worksheetExtensions: { 4: pictureChart(2, "Do They Have Short Hair?", "do / does + have · compare hair",
        ["long", "short", "curly", "straight", "blond", "dark"],
        [
          ["Lumi", ["long", "straight", "dark"]],
          ["Ludi", ["short", "curly", "dark"]],
          ["Nova", ["long", "curly", "blond"]],
          ["Milo", ["short", "straight", "blond"]]
        ], [
          ["Do Ludi and Milo have short hair?", "Yes, they do."],
          ["Do Lumi and Nova have straight hair?", "No, they don't."],
          ["Does Nova have long curly hair?", "Yes, she does."],
          ["Does Milo have short dark hair?", "No, he doesn't."],
          ["Who has long straight hair?","Lumi has long straight hair."],
          ["Who has short curly hair?","Ludi has short curly hair."],
          ["Does Nova have dark hair?","No, she has blond hair."],
          ["Do Lumi and Ludi have dark hair?","Yes, they have dark hair."]
        ]) },
      reading: reading("Lumi and Ludi's Hair", "do / does + have", [
      "Lumi has long, dark hair.",
      "She doesn't have short hair.",
      "Ludi has short, curly hair.",
      "He doesn't have long hair."
    ], [
      { q: "Does Lumi have long hair?", a: "Yes, she does." },
      { q: "Does Lumi have short hair?", a: "No, she doesn't." },
      { q: "Does Ludi have curly hair?", a: "Yes, he does." },
      { q: "Does Ludi have long hair?", a: "No, he doesn't." }
    ], ["long", "dark", "short", "curly"]) },
    "book-3/unit-7": {
      sportsPair(word, index, day) {
        // The subject belongs to this question, not to the sport icon.
        const subjects = [
          ["you", "I", "I", false],
          ["Lumi", "she", "Lumi", true],
          ["they", "they", "They", false],
          ["he", "he", "He", true],
          ["Lumi and Ludi", "they", "Lumi and Ludi", false],
          ["Mommy", "she", "Mommy", true],
          ["your friends", "they", "My friends", false],
          ["Ludi", "he", "Ludi", true]
        ];
        const [subject, pronoun, speaker, singular] = subjects[(index + day - 1) % subjects.length];
        const aux = singular ? "does" : "do";
        const statement = speaker + (singular ? " likes" : " like") + " to play " + word + ".";
        return {
          question: aux[0].toUpperCase() + aux.slice(1) + " " + subject + " like to play " + word + "?",
          answer: "Yes, " + pronoun + " " + aux + ". " + statement
        };
      },
      dayOnePictureSubjects: {
      basketball: ["do you", "I like"],
      "ping-pong": ["does Lumi", "Lumi likes"],
      volleyball: ["do they", "They like"],
      golf: ["does he", "He likes"],
      soccer: ["do Lumi and Ludi", "Lumi and Ludi like"],
      badminton: ["does Mommy", "Mommy likes"],
      football: ["does Ludi", "Ludi likes"],
      dodgeball: ["do you and Lumi", "We like"],
      tennis: ["does she", "She likes"],
      baseball: ["do you and Ludi", "We like"]
    }, reading: reading("Sports We Like", "like / likes to play", [
      "Lumi likes to play baseball.",
      "She also likes to play tennis.",
      "Mommy doesn't like to play baseball.",
      "She likes to play badminton."
    ], [
      { q: "Does Lumi like to play baseball?", a: "Yes, she does." },
      { q: "Does Lumi like to play tennis?", a: "Yes, she does." },
      { q: "Does Mommy like to play baseball?", a: "No, she doesn't." },
      { q: "What does Mommy like to play?", a: "She likes to play badminton." }
    ], ["baseball", "tennis", "badminton"]) },
    "book-3/unit-8": {
      pictureQuestionAnswers: true,
      choicePractice: choicePractice([
        ["What day ___ today?", "is", "are", "does"],
        ["I like to read a book ___ Mondays.", "on", "in", "at"],
        ["He doesn't ___ to watch TV on Sundays.", "like", "likes", "liking"],
        ["Do you like to ride a bike? Yes, we ___.", "do", "does", "are"],
        ["Today is Saturday. Tomorrow is ___.", "Sunday", "Saturday", "Friday"],
        ["She likes ___ a kite.", "to fly", "fly", "to flies"]
      ]),
      reading: reading("Saturday and Sunday", "days / likes to", [
      "Today is Saturday.",
      "Lumi likes to ride a bike.",
      "Ludi likes to read a book.",
      "Tomorrow is Sunday.",
      "They like to watch TV on Sundays."
    ], [
      { q: "What day is today?", a: "It is Saturday." },
      { q: "What day is tomorrow?", a: "Tomorrow is Sunday." },
      { q: "What does Lumi like to do?", a: "She likes to ride a bike." },
      { q: "What do they like on Sundays?", a: "They like to watch TV." }
    ], ["ride a bike", "read a book", "watch TV"]) },
    "book-3/unit-9": {
      choicePractice: choicePractice([
        ["How ___ the weather today?", "is", "are", "does"],
        ["___ sunny today.", "It's", "They are", "There are"],
        ["He ___ to go fishing on windy days.", "likes", "like", "liking"],
        ["What does Lumi ___ to do on rainy days?", "like", "likes", "liking"],
        ["I like to go ___.", "swimming", "swim", "swims"],
        ["Does Lumi like to go hiking? No, she ___.", "doesn't", "don't", "isn't"]
      ]),
      reading: reading("The Weather Today", "weather / likes to go", [
      "Today is sunny.",
      "Lumi likes to go swimming.",
      "Ludi likes to go fishing.",
      "He doesn't like to go hiking.",
      "Tomorrow is rainy."
    ], [
      { q: "How's the weather today?", a: "It is sunny." },
      { q: "What does Lumi like to do?", a: "She likes to go swimming." },
      { q: "What does Ludi like to do?", a: "He likes to go fishing." },
      { q: "Does Ludi like to go hiking?", a: "No, he doesn't." }
    ], ["sunny", "go swimming", "go fishing", "go hiking", "rainy"]) }
  };
  // Reviewed six-word-or-longer alternatives, scoped to the lesson.
  // Each template describes a single question or statement, never two joined answers.
  function reorderPack(book, unit, words, patterns) {
    const pack = window.UNIT_PACKS["book-" + book + "/unit-" + unit] ||= {};
    pack.reorderSentences = words.flatMap(word => patterns.map(pattern => pattern.replace("{}", word)));
  }
  reorderPack(1, 1, ["boy","girl","teacher","student","man","woman"], ["No, I am not a {}.", "No, you are not a {}."]);
  reorderPack(1, 2, ["sister","mother","aunt","cousin"], ["Lumi, is she your {}?", "Ludi, is she not your {}?", "No, she is not my {}."]);
  reorderPack(1, 3, ["six","seven","eight","nine"], ["Ludi, are you {} years old?", "I am not {} years old."]);
  reorderPack(1, 4, ["happy","sad","angry","tired"], ["Lumi and Ludi are not {}.", "Are you and your sister {}?"]);
  reorderPack(1, 5, ["pen","book","ruler","desk","chair","pencil"], ["Is it a pencil case, Lumi?", "Is it your school bag, Ludi?", "No, it is not my {}."]);
  reorderPack(1, 6, schoolColors, ["My pencil case is not {}."]);
  const colorQuestions = [
    "What color is your pencil case?", "Is the school bag red, Lumi?",
    "Ludi, what color is your pen?", "Is your pencil case green, Ludi?",
    "What color is the school bag?", "Is the pencil case yellow, Lumi?",
    "Lumi, what color is the ruler?", "Is your school bag blue, Ludi?"
  ];
  window.UNIT_PACKS["book-1/unit-6"].reorderSentences.push(...colorQuestions);
  window.UNIT_PACKS["book-1/unit-6"].worksheetExtensions = {2:{pageIndex:3,page:{
    type:"template_question_order",layout:"locked_template",title:"Build the Color Question",
    instruction:"Put the words in order. Ask about the color.",skill:"What color is …? · Is … red?",
    showPictures:true,
    items:colorQuestions.map((expectedAnswer,i)=>{
      const [object,color]=[["pencil case","pink"],["school bag","red"],["pen","orange"],["pencil case","green"],
        ["school bag","white"],["pencil case","yellow"],["ruler","purple"],["school bag","blue"]][i];
      return {expectedAnswer,asset:{word:color,objectWord:object,sprite:schoolColorPair(schoolObjects.indexOf(object),schoolColors.indexOf(color)).sprite}};
    })
  }}};
  reorderPack(1, 7, ["hat","dress","skirt","coat"], ["Lumi, is this your red {}?", "That is not my red {}."]);
  reorderPack(1, 8, ["rabbit","dog","cat","bird"], ["Ludi, is that your brown {}?", "That is not my black {}."]);
  reorderPack(1, 9, ["hungry","happy","sad","tired"], ["Are you and your brother {}?", "My sister and I are {}."]);
  reorderPack(2, 1, ["table","door","window","fan","telephone","blackboard"], ["Is there a {} in the classroom?", "There is no {} in the classroom."]);
  reorderPack(2, 2, ["ten","eleven","twelve","thirteen","fourteen","fifteen"], ["Are there {} books in the classroom?", "There are {} books in the classroom."]);
  reorderPack(2, 3, ["balls","robots","dolls","blocks","yo-yos"], ["How many {} are there in the classroom?", "There are two {} on the table."]);
  reorderPack(2, 4, ["pears","grapes","bananas","lemons","guavas"], ["Are these {} on the table?", "Those are not the green {}."]);
  reorderPack(2, 5, ["mangoes","cherries","tomatoes","oranges","kiwis"], ["Are those {} on the table?", "These are not the small {}."]);
  reorderPack(2, 6, ["sing","swim","type","dance","write","read"], ["Can your brother and sister {}?", "My sister and I can {}."]);
  reorderPack(2, 7, ["book","pencil","ruler","school bag"], ["Is your {} under the table?", "My {} is on the desk."]);
  reorderPack(2, 8, ["kitchen","bedroom","bathroom","living room"], ["Are Lumi and Ludi in the {}?", "My sister is in the {}."]);
  reorderPack(2, 9, ["tigers","lions","bears","snakes","zebras","goats","parrots","monkeys"], ["Do you and your sister like {}?", "Lumi and I do not like {}."]);
  reorderPack(3, 4, ["model car","jump rope","stuffed animal","new computer"], ["Does your brother want a {}?", "My sister wants a {}."]);
  window.UNIT_PACKS["book-3/unit-4"].workshopSentences = [
    "Who wants a new bicycle?", "We want a jump rope.", "They don't want a stuffed animal.",
    "Does your sister want a skateboard?", "I want a model car.", "My brother doesn't want a puzzle.",
    "What do Lumi and Ludi want?", "Do the children want a computer?", "She has a new jump rope.",
    "My friends want an action figure.", "Who has the model car?", "Ludi wants a new skateboard."
  ];
  reorderPack(3, 5, ["two big eyes","two long legs","two small hands","two big feet"], ["Who has {} and long arms?", "The boy does not have {}."]);
  reorderPack(3, 6, ["short","long","curly","straight","blond","dark"], ["Does your sister have {} hair?", "My brother does not have {} hair."]);
  const sportPack = window.UNIT_PACKS["book-3/unit-7"];
  for (const earlyUnit of ["unit-1","unit-2","unit-3"]) {
    const pack = window.UNIT_PACKS["book-1/"+earlyUnit] ||= {};
    pack.workshopExclude = /\b(we|they|them|their|these|those|parents|cousins)\b/i;
  }
  sportPack.pageTarget = 8;
  sportPack.choicePractice = choicePractice([
    ["My sister ___ to play golf.","likes","like","liking"],
    ["___ your friends play tennis?","Do","Does","Is"],
    ["Lumi doesn't ___ baseball.","play","plays","playing"],
    ["___ your brother like basketball?","Does","Do","Are"],
    ["They ___ like to play soccer.","don't","doesn't","isn't"],
    ["Does she play golf? No, she ___.","doesn't","don't","isn't"]
  ]);
  sportPack.reading = reading("At the Park","do / does · sports",[
    "Lumi and Ludi play tennis at the park.",
    "Mommy likes tennis, too.",
    "She doesn't like golf.",
    "Daddy likes golf and baseball.",
    "He doesn't play tennis.",
    "Ludi likes baseball, too."
  ],[
    {q:"Where do Lumi and Ludi play tennis?",a:"They play tennis at the park."},
    {q:"What do Lumi and Ludi play together?",a:"They play tennis."},
    {q:"Does Mommy like golf?",a:"No, she doesn't."},
    {q:"Does Mommy like tennis?",a:"Yes, she does."},
    {q:"What two sports does Daddy like?",a:"He likes golf and baseball."},
    {q:"Does Daddy play tennis?",a:"No, he doesn't."},
    {q:"Does Ludi like baseball?",a:"Yes, he does."},
    {q:"What sport do Daddy and Ludi both like?",a:"They like baseball."}
  ],["tennis"]);
  const sportPage = (pageIndex, type, title, instruction, items, extra = {}) => ({
    pageIndex, page: { type, title, instruction, items, layout: "locked_template", skill: "do / does · like to play", ...extra }
  });
  const checkSports = rows => {
    const extension = readAndCheck(4, rows);
    extension.page.skill = "do / does · like to play";
    return extension;
  };
  const sportPairs = [
    ["What does your sister like to play?", "My sister likes to play golf."],
    ["Does Ludi like to play soccer?", "No, Ludi doesn't like to play soccer."],
    ["What do Lumi and Ludi like to play?", "Lumi and Ludi like to play tennis."],
    ["Do you like to play basketball?", "Yes, I like to play basketball."],
    ["What does your brother like to play?", "My brother likes to play baseball."],
    ["Do your friends like to play volleyball?", "Yes, my friends like to play volleyball."],
    ["Does Mommy like to play badminton?", "Yes, Mommy likes to play badminton."],
    ["Does Lumi like to play football?", "No, Lumi doesn't like to play football."]
  ];
  sportPack.worksheetExtensions = {
    1: [sportPage(1,"matching","Look and Match","Match each question to its answer.",[
      ["What does Mommy like to do?","Mommy likes to play golf."],
      ["Who likes to play football?","Ludi likes to play football."],
      ["Does Lumi play volleyball?","No, she doesn't play volleyball."],
      ["What do your friends like to play?","My friends like to play soccer."],
      ["Do you play badminton?","Yes, I play badminton."],
      ["What does your sister like to do?","My sister likes to play basketball."],
      ["Do Lumi and Ludi play tennis?","Yes, Lumi and Ludi play tennis."],
      ["Does your brother like baseball?","No, my brother doesn't like baseball."]
    ].map(([left,right])=>({left,right,expectedAnswer:left+" → "+right}))), checkSports([
      [["My sister","My friends"], "likes to play soccer.",0],
      [["Ludi","Ludi and I"], "don't like to play golf.",1],
      [["Does Mommy","Do Mommy"], "like to play basketball?",0],
      [["My brother likes","My brother like"], "to play tennis.",0],
      [["Do they","Does they"], "like to play volleyball?",0],
      [["She don't","She doesn't"], "like to play baseball.",1],
      [["Lumi and Ludi likes","Lumi and Ludi like"], "to play badminton.",1],
      [["Does he likes","Does he like"], "to play ping-pong?",1]
    ])],
    2: sportPage(4,"order_match","Put in Order and Match","Write each question. Match it to an answer (A–H).",
      sportPairs.map(([question, reply],i)=>({question,reply,prompt:question,expectedAnswer:question+" — "+["D","G","B","F","A","H","E","C"][i]})),
      {bank:[4,2,7,0,6,3,1,5].map(i=>sportPairs[i][1])}),
    3: sportPage(4,"sport_passage","Read and Write","Read about Lumi and Ludi. Write the missing words.",
      [
        ["Lumi likes to ___ tennis.","play"],["Ludi ___ to play tennis, too.","likes"],
        ["They like ___ play tennis.","to"],["___ Lumi like to play golf?","Does"],
        ["No, she ___.","doesn't"],["___ Lumi and Ludi like to play soccer?","Do"],
        ["Yes, they ___.","do"],["Lumi and Ludi ___ to play soccer.","like"]
      ].map(([prompt,key])=>({prompt,key,expectedAnswer:prompt.replace("___",key)})),{fixedOrder:true}),
    4: [
      sportPage(2,"circle_draw","Read, Circle, and Draw","Circle the correct words. Draw each person's sport.",
        [
          ["Lumi ( like / likes ) to play tennis.","likes"],["She ( don't / doesn't ) like to play golf.","doesn't"],
          ["( Do / Does ) she like to play tennis?","Does"],["Yes, she ( do / does ).","does"],
          ["Ludi and Milo ( play / plays ) soccer.","play"],["They ( like / likes ) to play soccer.","like"],
          ["( Do / Does ) they like to play golf?","Do"],["No, they ( don't / doesn't ).","don't"]
        ].map(([prompt,key])=>({prompt,expectedAnswer:prompt.replace(/\( [^()]+ \)/,key)})),{fixedOrder:true,drawLabels:["Lumi","Ludi and Milo"]}),
      checkSports([
        [["Do your friends","Does your friend"],"like to play golf? Yes, they do.",0],
        [["Lumi and Ludi","Lumi"],"doesn't play basketball.",1],
        [["Do you","Does she"],"like to play baseball? No, she doesn't.",1],
        [["My brother","My brothers"],"plays soccer with Ludi.",0],
        [["He wants","They wants"],"to play tennis.",0],
        [["Does Ludi play","Does Ludi plays"],"volleyball?",0],
        [["My sister likes","My sisters like"],"badminton. They play with Lumi.",1],
        [["Do they","Do you"],"like to play football? Yes, I do.",1]
      ])
    ]
  };
  sportPack.reorderSentences = [
    "Lumi and Ludi like to play basketball.", "My friends like to play golf.",
    "My sister likes to play ping-pong.", "Mommy doesn't like to play volleyball.",
    "Ludi doesn't like to play soccer.", "We don't like to play badminton.",
    "My brother likes to play football.", "They don't like to play dodgeball.",
    "She doesn't like to play tennis.", "My friends don't like to play baseball."
  ];
  reorderPack(3, 8, ["Sundays","Mondays","Tuesdays","Fridays"], ["What do you like to do on {}?", "I like to play tennis on {}."]);
  reorderPack(3, 9, ["sunny","rainy","windy","cloudy"], ["What do you like to do on {} days?", "I like to read on {} days."]);
  // Brackets mark authored gaps; the complete passage is never printed on the student page.
  function passageDay(book,unit,title,lines,bank) {
    const pack=window.UNIT_PACKS["book-"+book+"/unit-"+unit];
    const items=[];
    for(const line of lines) for(const match of line.matchAll(/\[([^\]]+)\]/g)){
      const clean=s=>s.replace(/\[([^\]]+)\]/g,"$1");
      const before=clean(line.slice(0,match.index)), after=clean(line.slice(match.index+match[0].length));
      items.push({prompt:before+"______"+after,key:match[1],expectedAnswer:before+"["+match[1]+"]"+after});
    }
    pack.passagePractice={type:"passage_fill",layout:"locked_template",fixedOrder:true,title,
      skill:pack.reading?.skill || "Reading",instruction:"Read the passage. Fill in the blanks. You may use a word again.",lines,bank,items};
  }
  passageDay(2,6,"Lumi and Ludi",[
    "I [am] Lumi and this [is] Ludi.",
    "We [are] students and we [can] dance.",
    "Ludi [is] tired but he [can] sing.",
    "I [am] happy and we [can] sing."
  ],["can","are","am","is","an"]);
  passageDay(2,1,"Our Classroom",[
    "This [is] my classroom.",
    "There [is] [a] table and [a] chair.",
    "Is [there] a fan on the table?",
    "Yes, [there] [is] [a] fan."
  ],["a","is","there","an","are"]);
  passageDay(3,2,"Lunch with Lumi",[
    "Lumi [likes] pizza for lunch.",
    "Ludi [does] not like pizza.",
    "He [likes] salad and chicken nuggets.",
    "“[Do] you like salad, Lumi?”",
    "“Yes, I [do],” she says.",
    "They [like] salad, but only Lumi [likes] the [pizza]."
  ],["do","likes","pizza","like","does","hamburger"]);
  passageDay(3,6,"Our Hair",[
    "Lumi [has] long hair and Ludi has short hair.",
    "They both [have] dark hair.",
    "Does Ludi [have] long hair like Lumi?",
    "No, he [doesn't]; his hair is [short].",
    "“[Do] you have dark hair, Lumi?”",
    "“Yes, I [do]; Ludi and I [have] dark hair.”"
  ],["do","has","short","have","doesn't","long","are"]);
  passageDay(3,4,"A Gift for Ludi",[
    "This [is] a gift for Ludi.",
    "Does he [want] a new computer?",
    "No, he [doesn't]; he [wants] a model car.",
    "It [is] a red model car!",
    "“I [am] happy! I [want] this car!”",
    "Lumi and Ludi [are] happy."
  ],["are","wants","am","is","want","doesn't","an"]);
  const pictureAnswerExtras = {
    "book-1/unit-1": {
      "girl": ["A boy or a girl?","I am a girl."],
      "teacher": ["A teacher or a student?","I am a teacher."],
      "man": ["A man or a woman?","I am a man."]
    },
    "book-1/unit-2": {
      "father": ["Is he your father?","Yes, he is my father."],
      "mother": ["Is she your aunt?","No, she is my mother."],
      "aunt": ["Is she your sister?","No, she is my aunt."],
      "uncle": ["Is he your uncle?","Yes, he is my uncle."],
      "brother": ["Is he your grandfather?","No, he is my brother."],
      "sister": ["Is she your sister?","Yes, she is my sister."],
      "grandfather": ["Is he your brother?","No, he is my grandfather."]
    },
    "book-1/unit-3": {
      "one": ["Are you two?","No, I am one."],
      "two": ["Is he two?","Yes, he is two."],
      "three": ["Is she five?","No, she is three."],
      "four": ["Are you four?","Yes, I am four."],
      "five": ["Is he six?","No, he is five."],
      "six": ["Is she six?","Yes, she is six."],
      "seven": ["Are you eight?","No, I am seven."],
      "nine": ["Is he nine?","Yes, he is nine."]
    },
    "book-1/unit-7": {
      "coat": ["Is this a coat?","Yes, it is a coat."],
      "dress": ["Is that a skirt?","No, it is a dress."],
      "jacket": ["Is this a shirt?","No, it is a jacket."],
      "T-shirt": ["Is that a T-shirt?","Yes, it is a T-shirt."],
      "shirt": ["Is that a coat?","No, it is a shirt."],
      "skirt": ["Is this a skirt?","Yes, it is a skirt."],
      "hat": ["Is this a dress?","No, it is a hat."],
      "cap": ["Is that a cap?","Yes, it is a cap."]
    },
    "book-2/unit-8": {
      "kitchen": ["Are you in the kitchen?","Yes, I am in the kitchen."],
      "bedroom": ["Is he in the bathroom?","No, he is in the bedroom."],
      "bathroom": ["Is she in the bathroom?","Yes, she is in the bathroom."],
      "garden": ["Are they in the bedroom?","No, they are in the garden."],
      "basement": ["Where is Ludi?","He is in the basement."],
      "yard": ["Where are Lumi and Ludi?","They are in the yard."]
    },
    "book-3/unit-8": {
      "Sunday": ["Is today Monday?","No, it is Sunday."],
      "Monday": ["What day is tomorrow if today is Sunday?","Tomorrow is Monday."],
      "Tuesday": ["Is today Tuesday?","Yes, it is Tuesday."],
      "Wednesday": ["Is it Thursday today?","No, it is Wednesday."],
      "Friday": ["Is it Friday today?","Yes, it is Friday."],
      "Thursday": ["Is today Saturday?","No, it is Thursday."],
      "Saturday": ["Is it Saturday today?","Yes, it is Saturday."]
    },
    "book-3/unit-9": {
      "sunny": ["Is it rainy today?","No, it is sunny."],
      "snowy": ["Is it snowy today?","Yes, it is snowy."],
      "rainy": ["Is it windy today?","No, it is rainy."],
      "cloudy": ["Is it cloudy today?","Yes, it is cloudy."]
    }
  };
  for (const [id,rows] of Object.entries(pictureAnswerExtras)) (window.UNIT_PACKS[id] ||= {}).pictureAnswerExtras = rows;
  const extraReorders = {
    "book-1/unit-2": ["Is your brother a student, Lumi?","Is your father a teacher, Ludi?","Lumi, is this man your uncle?","Is that girl your sister, Ludi?","My mother is not a teacher.","My little sister is a student.","That man is not my grandfather.","That boy is not my brother."],
    "book-1/unit-3": ["Is your sister six years old?","Is your cousin three years old?","Is your brother eight years old?","Is the boy ten years old?","My sister is seven years old.","The little boy is only five."],
    "book-1/unit-4": ["Is your little sister happy today?","Is that tall boy your brother?","Are your mother and father tired?","Is the little girl sad today?","My little brother is not happy.","My father is very tired today.","That tall girl is my sister.","My sister is not sad today."],
    "book-1/unit-5": ["Is this pen your pen, Lumi?","Is that desk your desk, Ludi?","Ludi, is this your pencil case?","Is your pencil in this bag?","What is in your pencil case?","Lumi, is this your school bag?","Is that your new pencil case?"],
    "book-1/unit-7": ["Is that your sister's blue dress?","Is this your brother's green shirt?","What color is your new skirt?","What color is your father's coat?","That blue hat is my sister's.","My brother's shirt is not yellow.","This is my mother's new dress.","My skirt is green and white."],
    "book-1/unit-8": ["Is that a big brown horse?","Is this your little white rabbit?","Is the black cat your pet?","Is this a small yellow bird?","That big brown horse is mine.","My little white rabbit is hungry.","This is not my black cat.","That small yellow bird is happy."],
    "book-1/unit-9": ["Are the little monkeys hungry today?","Are the big animals thirsty now?","Is that small tiger hungry too?","Are the elephants tired or thirsty?","The little monkeys are hungry now.","Those big elephants are not thirsty.","That small tiger is not happy.","The lions are not tired today."],
    "book-2/unit-1": ["Is there a fan in your classroom?","Is there a telephone by the door?"],
    "book-2/unit-2": ["Are there eleven pens on your desk?","Are there fourteen rulers on the table?"],
    "book-2/unit-3": ["There are five dolls on my desk.","There is one robot in the box.","There are three balls in the bag."],
    "book-2/unit-4": ["Are those yellow bananas for your sister?","Are these the grapes in your bag?","What color are those big watermelons?","These are the bananas for my brother.","Those are the pears in my bag.","The small green grapes are for Lumi."],
    "book-2/unit-5": ["Are these the oranges for your brother?","Are those red cherries in your bag?","What color are those big mangoes?","Those are the kiwis for my sister.","These are my three big red tomatoes.","The two small oranges are for Ludi."],
    "book-2/unit-6": ["Can your mother and father type?","Can the boy and his sister dance?","My brother and I can swim.","Lumi and her sister can sing."],
    "book-2/unit-7": ["Where is the book on your desk?"],
    "book-2/unit-8": ["Is your brother in the living room?","Where are your mother and father now?","Are the children in the bedroom?"],
    "book-3/unit-1": ["My sister and I both like puppies.","Our friends do not like spiders."],
    "book-3/unit-2": ["My brother likes pizza with French fries.","Lumi does not like fried chicken."],
    "book-3/unit-4": ["Does your little sister want a model car?"],
    "book-3/unit-8": ["What does Ludi like to do on Saturdays?","Do the children ride their bikes on Sundays?"],
    "book-3/unit-9": ["My sister goes swimming on sunny days.","My friends like to go fishing on Sundays.","Ludi likes to read books on rainy days.","We like to fly kites on windy days."]
  };
  for(const [key,rows] of Object.entries(extraReorders)) (window.UNIT_PACKS[key] ||= {}).extraReorders = rows;
  const writingPairs = {
    "book-1/unit-2": [["grandfather","Is he your grandfather?","Yes, he is my grandfather."],["aunt","Is she your aunt?","Yes, she is my aunt."],["brother","Is he your brother?","Yes, he is my brother."]],
    "book-1/unit-3": [["eight","Are you eight years old?","Yes, I am eight years old."],["six","Is she six years old?","Yes, she is six years old."]],
    "book-1/unit-7": [["dress","Is that a dress?","Yes, that is a dress."],["hat","Is this a hat?","Yes, this is a hat."],["skirt","Is that a skirt?","Yes, that is a skirt."]],
    "book-2/unit-8": [["garden","Is she in the garden?","Yes, she is in the garden."],["kitchen","Is he in the kitchen?","Yes, he is in the kitchen."]],
    "book-3/unit-8": [["Monday","Is today Monday?","Yes, today is Monday."],["Saturday","Is today Saturday?","Yes, today is Saturday."],["read a book","Does she like to read a book?","Yes, she likes to read a book."]]
  };
  for(const [key,rows] of Object.entries(writingPairs)) (window.UNIT_PACKS[key] ||= {}).writingPairs = rows;
  // Fixed Day 2 texts and their own comprehension questions (not the Day 3 reading bank).
  const expandedReadings = [
    [2,1,["Mia and Ben are in Mia's classroom.","There is a blue door and a whiteboard.","The table is brown, not black.","There is a fan but no telephone."], [
      "Is this Mia's classroom?|Yes, it is.",
      "What color is the door?|It is blue.",
      "Is there a blackboard or a whiteboard?|There is a whiteboard.",
      "What color is the table?|It is brown.",
      "Is the table black?|No, it is not.",
      "Is there a fan?|Yes, there is.",
      "Is there a telephone?|No, there is not.",
      "Who is in class with Mia?|Ben is in class with Mia."
    ], ["door","fan"]],
    [2,2,["There are eleven blue books.","There are fifteen red pens.","The twelve rulers are green.","There is one yellow eraser."], [
      "Are there ten books?|No, there are eleven books.",
      "What color are the books?|They are blue.",
      "Are the fifteen pens green?|No, they are red.",
      "Are there fifteen pens or fifteen rulers?|There are fifteen pens.",
      "What color are the rulers?|They are green.",
      "Are there twelve rulers?|Yes, there are.",
      "Is there one eraser?|Yes, there is.",
      "What color is the eraser?|It is yellow."
    ], []],
    [2,3,["There is one red ball.","There are five green yo-yos.","The ten blocks are blue.","There are two brown teddy bears."], [
      "How many balls are there?|There is one ball.",
      "What color is the ball?|It is red.",
      "Are there four yo-yos?|No, there are five yo-yos.",
      "What color are the yo-yos?|They are green.",
      "How many blocks are there?|There are ten blocks.",
      "Are the blocks brown?|No, they are blue.",
      "Is there one teddy bear?|No, there are two teddy bears.",
      "What color are the teddy bears?|They are brown."
    ], ["ball","blocks"]],
    [2,4,["These are three bananas and two pears.","The pears are green.","Those are four guavas and two watermelons.","The guavas are yellow."], [
      "What are these?|They are bananas and pears.",
      "What are those?|They are guavas and watermelons.",
      "How many bananas are there?|There are three bananas.",
      "Are there three pears?|No, there are two pears.",
      "What color are the pears?|They are green.",
      "Are there four guavas?|Yes, there are.",
      "How many watermelons are there?|There are two watermelons.",
      "Are the guavas green?|No, they are yellow."
    ], ["banana","pear","guava","watermelon"]],
    [2,5,["These are two peaches and three kiwis.","The peaches are pink.","Those are five mangoes and four oranges.","The mangoes are yellow."], [
      "What are these?|They are peaches and kiwis.",
      "What are those?|They are mangoes and oranges.",
      "Are there two kiwis?|No, there are three kiwis.",
      "How many peaches are there?|There are two peaches.",
      "What color are the peaches?|They are pink.",
      "Are there five mangoes?|Yes, there are.",
      "How many oranges are there?|There are four oranges.",
      "Are the mangoes green?|No, they are yellow."
    ], ["peach","kiwi","mango","orange"]],
    [2,6,["Lumi and Ludi are students.","Lumi can sing but cannot dance.","Ludi can dance but cannot sing.","Their teacher can sing and dance."], [
      "Are Lumi and Ludi teachers?|No, they are students.",
      "Can Lumi sing?|Yes, she can.",
      "Can Ludi sing?|No, he cannot.",
      "What can Ludi do?|He can dance.",
      "Can Lumi dance with Ludi?|No, she cannot.",
      "What can their teacher do?|Their teacher can sing and dance.",
      "Can the teacher and Lumi sing together?|Yes, they can.",
      "Who can dance with Ludi?|The teacher can dance with Ludi."
    ], ["dance","sing"]],
    [2,7,["My red book is under the desk.","My blue pen is on the table.","Goody is behind the door.","His small ball is next to him."], [
      "Where is my book?|It is under the desk.",
      "What color is my book?|It is red.",
      "Where is my pen?|It is on the table.",
      "Is my pen red?|No, it is blue.",
      "Where is Goody?|He is behind the door.",
      "What is next to Goody?|His ball is next to him.",
      "Is the ball big?|No, it is small.",
      "Is the pen under the desk?|No, the book is under the desk."
    ], []],
    [2,8,["Lumi and Mia are in the kitchen.","They can see Dad in the garden.","Ludi is in the bedroom with Goody.","Their cat is under Ludi's bed."], [
      "Where is Mia?|She is in the kitchen.",
      "Who is with Mia?|Lumi is with Mia.",
      "Where is Dad?|He is in the garden.",
      "Can the girls see Dad?|Yes, they can.",
      "Where is Ludi?|He is in the bedroom.",
      "Who is with Ludi?|Goody is with Ludi.",
      "Where is the cat?|It is under Ludi's bed.",
      "Is Goody in the kitchen?|No, he is in the bedroom."
    ], ["kitchen","bedroom"]],
    [2,9,["Lumi: I like tigers, zebras, and bears.","Ludi: I like parrots and zebras.","Lumi: I don't like snakes or lions.","Ludi: I like snakes, but not goats."], [
      "Lumi, do you like tigers?|Yes, I like tigers.",
      "Ludi, what birds do you like?|I like parrots.",
      "Do both children like zebras?|Yes, they do.",
      "Lumi, do you like snakes?|No, I don't.",
      "Ludi, do you like snakes or goats?|I like snakes.",
      "Lumi, what animals don't you like?|I don't like snakes or lions.",
      "Lumi, do you like bears?|Yes, I do.",
      "Ludi, do you like goats?|No, I don't like goats."
    ], ["tiger","zebra","parrot"]],
    [3,6,["Lumi has long, dark hair.","Her sister Nova has short, dark hair.","Ludi has short, blond hair.","His hair is curly, but Nova's is straight.","Lumi wants curly hair like Ludi's."], [
      "Who has long hair?|Lumi has long hair.",
      "Do the sisters have dark hair?|Yes, they do.",
      "Does Nova have long hair?|No, she has short hair.",
      "What color is Ludi's hair?|It is blond.",
      "Is Nova's hair curly or straight?|It is straight.",
      "Who has curly hair?|Ludi has curly hair.",
      "What hair does Lumi want?|She wants curly hair.",
      "Who is Lumi's sister?|Nova is her sister."
    ], ["long","short"]],
    [3,8,["Today is Saturday.","Lumi likes to ride a bike with Nova.","Ludi likes to read a book with Dad.","Tomorrow is Sunday.","On Sundays they all watch TV at home."], [
      "What day is today?|It is Saturday.",
      "Who rides a bike with Lumi?|Nova rides with Lumi.",
      "What does Ludi like to do?|He likes to read a book.",
      "Who reads with Ludi?|Dad reads with Ludi.",
      "What day is tomorrow?|Tomorrow is Sunday.",
      "What do they do on Sundays?|They watch TV together.",
      "Where do they watch TV?|They watch TV at home.",
      "Does Lumi like to ride a bike?|Yes, she does."
    ], ["ride a bike","read a book","watch TV"]],
    [3,9,["It is sunny this Saturday.","Lumi and Nova go swimming.","Ludi goes fishing with Dad.","He does not like to go hiking.","On rainy days they all read at home."], [
      "What day is it?|It is Saturday.",
      "How is the weather today?|It is sunny.",
      "What do the girls do today?|They go swimming.",
      "Who goes swimming with Lumi?|Nova goes with Lumi.",
      "What does Ludi do today?|He goes fishing.",
      "Who goes with Ludi?|Dad goes with Ludi.",
      "Does Ludi like to go hiking?|No, he doesn't.",
      "What do they do on rainy days?|They read at home."
    ], ["sunny","go swimming","go fishing"]]
  ];
  for(const [b,u,lines,rows,heroWords] of expandedReadings){
    const r=window.UNIT_PACKS["book-"+b+"/unit-"+u].reading;
    Object.assign(r,{lines,heroWords,questions:rows.map(row=>{const [q,a]=row.split("|");return {q,a};})});
    r.pairedFruit = b===2 && [4,5].includes(u);
  }
})(window);
