(function () {
  "use strict";

  function escapeHtml(value) {
    return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  }

  function assetMarkup(asset, alt = "Picture prompt") {
    if (!asset) return "";
    if (asset.image) return `<img class="wb-picture" src="${escapeHtml(asset.image)}" alt="${escapeHtml(alt)}">`;
    if (asset.sprite) {
      const { src = "", cols = 1, rows = 1, col = 0, row = 0 } = asset.sprite;
      const x = cols > 1 ? Number(col) * 100 / (Number(cols) - 1) : 0;
      const y = rows > 1 ? Number(row) * 100 / (Number(rows) - 1) : 0;
      return `<span class="wb-picture wb-sprite" role="img" aria-label="${escapeHtml(alt)}" style="background-image:url('${escapeHtml(src)}');background-size:${Number(cols) * 100}% ${Number(rows) * 100}%;background-position:${x}% ${y}%"></span>`;
    }
    return asset.visual ? `<span class="wb-visual" role="img" aria-label="${escapeHtml(alt)}">${escapeHtml(asset.visual)}</span>` : "";
  }

  const NUMBER_WORDS = {
    one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20
  };

  function countCue(item) {
    if(item?.count) return String(item.count);
    const text = [item?.expectedAnswer, item?.answer, item?.prompt, item?.question, item?.left].filter(Boolean).join(" ");
    const match = text.match(/There are\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/i)
      || text.match(/Are there\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)\b/i);
    if (!match) return "";
    return String(NUMBER_WORDS[match[1].toLowerCase()] || match[1]);
  }

  function itemPicture(item, alt = "Picture prompt") {
    const picture = assetMarkup(item?.asset, alt);
    if (!picture) return "";
    const count = countCue(item);
    if (!count || (!item.asset?.image && !item.asset?.sprite && String(item.asset?.visual || "") === count)) return picture;
    return `<span class="wb-picture-cue">${picture}<b class="wb-picture-count">${escapeHtml(count)}</b></span>`;
  }

  function answerLines(count = 1) {
    const guide = '<i class="wb-handwriting-row" aria-hidden="true"><b></b><b></b><b></b><b></b></i>';
    return `<span class="wb-answer-lines" aria-label="Four-line English handwriting guide">${Array.from({ length: count }, () => guide).join("")}</span>`;
  }

  function pictureSentence(item, index) {
    return `<li class="wb-picture-prompt"><span class="wb-number">${index + 1}</span>${itemPicture(item)}<div><small>${escapeHtml(item.subjectCue || "Look at the picture.")}</small><p>${escapeHtml(item.starter || "")} ${answerLines(item.lines || 1)}</p></div></li>`;
  }

  function standardItem(item, index) {
    return `<li class="wb-question-card"><span class="wb-number">${index + 1}</span>${itemPicture(item)}<div><p>${escapeHtml(item.prompt)}</p>${answerLines(item.lines || 1)}</div></li>`;
  }

  function matching(page) {
    return `<div class="wb-matching-section"><div class="wb-matching"><ol>${page.items.map((item, index) => `<li><span>${index + 1}</span>${itemPicture(item)}<b>${escapeHtml(item.left)}</b></li>`).join("")}</ol><ol>${page.items.map((item, index) => `<li><span>${String.fromCharCode(65 + index)}</span><b>${escapeHtml(item.right)}</b></li>`).join("")}</ol></div></div>`;
  }

  function multipleChoice(page) {
    const cards = page.items.map((item, index) => {
      const picture = itemPicture(item, item.prompt);
      return `<li class="wb-choice-card${picture ? "" : " is-text-only"}"><span class="wb-number">${index + 1}</span>${picture}<div><p>${escapeHtml(item.prompt)}</p><ol>${item.choices.map((choice, choiceIndex) => `<li><span>${String.fromCharCode(65 + choiceIndex)}</span>${escapeHtml(choice)}</li>`).join("")}</ol></div></li>`;
    }).join("");
    return `<div class="wb-choice-section"><ol class="wb-choice-list">${cards}</ol></div>`;
  }

  function bigPicture(page) {
    return `<div class="wb-big-picture"><div class="wb-scene-grid">${(page.sceneAssets || []).map((asset) => assetMarkup(asset)).join("")}</div><ol>${page.items.map(standardItem).join("")}</ol></div>`;
  }

  function storyCloze(page) {
    const hero = (page.heroAssets || []).map((asset) => assetMarkup(asset, "Story picture")).join("");
    const intro = (page.introLines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("");
    const prompts = page.items.map((item) => `<section class="wb-passage-prompt"><div><p>${escapeHtml(item.question)}</p>${answerLines(1)}</div>${itemPicture(item, item.expectedAnswer)}</section>`).join("");
    const ending = (page.endingLines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("");
    return `<section class="wb-story-cloze wb-passage-page"><div class="wb-passage-hero">${hero}</div><div class="wb-passage-copy">${intro}</div>${prompts}<div class="wb-passage-copy wb-passage-ending">${ending}</div></section>`;
  }

  function readingCloze(page) {
    const pictures = (page.heroAssets || []).slice(0, 1).map((asset) => `
      <figure>${assetMarkup(asset, "Story picture")}</figure>`).join("");
    let blankNumber = 0;
    const passage = escapeHtml((page.passageLines || []).join(" ")).replace(/________/g, () => {
      blankNumber += 1;
      return `<span class="wb-cloze-blank"><b>${blankNumber}</b><i></i></span>`;
    });
    const wordBank = (page.wordBank || []).map((word) => `<span>${escapeHtml(word)}</span>`).join("");
    const ending = (page.endingLines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("");
    return `<section class="wb-reading-cloze wb-passage-page">
      ${wordBank ? `<div class="wb-cloze-word-bank"><strong>Word Bank</strong><div>${wordBank}</div></div>` : ""}
      ${pictures ? `<div class="wb-reading-cloze-pictures is-single">${pictures}</div>` : ""}
      <div class="wb-reading-cloze-passage"><p>${passage}</p></div>
      <div class="wb-passage-copy wb-passage-ending">${ending}</div>
      <div class="wb-reading-cloze-write"><strong>My complete sentence:</strong>${answerLines(1)}</div>
    </section>`;
  }

  function readingComprehension(page) {
    const picture = (page.heroAssets || []).slice(0, 1).map((asset) => `
      <figure>${assetMarkup(asset, "Reading picture")}</figure>`).join("");
    const fruitScene = page.fruitScene ? `<div class="wb-fruit-scene">
      <div class="wb-fruit-group is-near"><strong>${escapeHtml(page.fruitScene.near?.label || "these · near")}</strong><div>${Array.from({ length: page.fruitScene.near?.count || 3 }, () => assetMarkup(page.fruitScene.near?.asset, "Fruit near Lumi")).join("")}</div></div>
      <span class="wb-scene-arrow">→</span>
      <figure class="wb-fruit-actor">${assetMarkup(page.fruitScene.actor, "Lumi pointing")}</figure>
      <span class="wb-scene-arrow is-far">→</span>
      <div class="wb-fruit-group is-far"><strong>${escapeHtml(page.fruitScene.far?.label || "those · far")}</strong><div>${Array.from({ length: page.fruitScene.far?.count || 3 }, () => assetMarkup(page.fruitScene.far?.asset, "Fruit far from Lumi")).join("")}</div></div>
    </div>` : "";
    const groups = page.pairedFruit && page.heroAssets?.length===4 ? '<div class="wb-fruit-pairs">'+["These","Those"].map((label,i)=>'<figure><b>'+label+'</b>'+page.heroAssets.slice(i*2,i*2+2).map(a=>assetMarkup(a,"Fruit")).join("")+'</figure>').join("")+'</div>' : "";
    const passage = `<p>${escapeHtml((page.passageLines || []).join(" "))}</p>`;
    const questions = (page.items || []).map((item, index) => `
      <li><span class="wb-reading-number">${index + 1}.</span><div><p>${escapeHtml(item.prompt)}</p>${answerLines(1)}</div></li>`).join("");
    return `<section class="wb-reading-comprehension wb-passage-page">
      <div class="wb-reading-card${fruitScene ? " is-fruit-reading" : ""}">
        ${fruitScene || groups || (picture ? `<div class="wb-reading-scene">${picture}</div>` : "")}
        <div class="wb-reading-text">${passage}</div>
      </div>
      <ol>${questions}</ol>
    </section>`;
  }

  function chainQuestions(page) {
    const lines = page.items.map((item, index) => `<li><span class="wb-chain-step">${index + 1}</span><div><small>${escapeHtml(item.lead)}</small><p>${escapeHtml(item.prompt)}</p>${answerLines(1)}</div>${itemPicture(item, item.expectedAnswer)}</li>`).join("");
    return `<section class="wb-chain"><p class="wb-story-intro">${escapeHtml(page.intro)}</p><ol>${lines}</ol><div class="wb-chain-new"><strong>My next question:</strong>${answerLines(1)}</div></section>`;
  }

  function lockedTemplateItem(item, index, showPictures) {
    const picture = showPictures ? itemPicture(item, item.alt || item.expectedAnswer || "Picture prompt") : "";
    return `<li class="wb-template-item${showPictures ? " has-picture" : ""}"><span class="wb-template-number">${index + 1}.</span><p>${escapeHtml(item.prompt)}</p>${picture}${answerLines(1)}</li>`;
  }

  function lockedTemplateBody(page) {
    const showPictures = page.showPictures ?? page.type === "template_picture_answer";
    return `<ol class="wb-template-list">${page.items.map((item, index) => lockedTemplateItem(item, index, showPictures)).join("")}</ol>`;
  }

  function readAndCheck(page) {
    return `<ol class="wb-read-check-list">${page.items.map((item, index) => `
      <li><span class="wb-template-number">${index + 1}.</span>
        <div class="wb-read-check-card">
          <div class="wb-read-check-options">${item.fragments.map((choice) => `
            <div><span class="wb-check-box" aria-hidden="true"></span><span>${escapeHtml(choice)}</span></div>`).join("")}</div>
          <p>${escapeHtml(item.prompt)}</p>
        </div>
      </li>`).join("")}</ol>`;
  }

  function dialogueBlock(lines, className = "") {
    return `<div class="wb-dialogue-block ${className}">${(lines || []).map((line) => `<p>${escapeHtml(line)}</p>`).join("")}</div>`;
  }

  function choiceLetters(choices) {
    return `<ol class="wb-context-choices">${(choices || []).map((choice, index) => `<li><span>${String.fromCharCode(65 + index)}</span>${escapeHtml(choice)}</li>`).join("")}</ol>`;
  }

  function contextChoicePage(page, lineKey) {
    return `<ol class="wb-context-list">${page.items.map((item, index) => `<li><span class="wb-template-number">${index + 1}.</span>${dialogueBlock(item[lineKey] || item.contextLines || item.situationLines)}${choiceLetters(item.choices)}</li>`).join("")}</ol>`;
  }

  function dialogueOrder(page) {
    const copySpace = page.orderOnly ? "" : `<div class="wb-context-write"><strong>Write the complete conversation.</strong>${answerLines(1)}</div>`;
    return `<ol class="wb-order-list">${page.items.map((item, index) => `<li><span class="wb-template-number">${index + 1}.</span>${dialogueBlock(item.lines, "wb-order-lines")}<div class="wb-order-answer"><strong>Order:</strong> ____ → ____ → ____ → ____</div></li>`).join("")}</ol>${copySpace}`;
  }

  function findDialogueMistake(page) {
    return `<ol class="wb-mistake-list">${page.items.map((item, index) => `<li><span class="wb-template-number">${index + 1}.</span>${dialogueBlock(item.dialogueLines)}${answerLines(1)}</li>`).join("")}</ol>`;
  }

  function useInformation(page) {
    const questions = page.items.map((item, index) => `<li><span class="wb-template-number">${index + 1}.</span><p>${escapeHtml(item.prompt)}</p>${answerLines(1)}</li>`).join("");
    if (page.pictureTable) {
      const { columns, rows } = page.pictureTable;
      const headers = columns.map(({ asset }, index) => `<th scope="col">${assetMarkup(asset, `Action picture ${index + 1}`)}</th>`).join("");
      const marks = rows.map(({ name, checked, can }) => `<tr><th scope="row">${escapeHtml(name)}</th>${columns.map(({ word }) => `<td>${(checked || can).includes(word) ? "✓" : "✗"}</td>`).join("")}</tr>`).join("");
      return `<section class="wb-picture-information"><table aria-label="Picture chart"><thead><tr><td></td>${headers}</tr></thead><tbody>${marks}</tbody></table><ol class="wb-information-questions">${questions}</ol></section>`;
    }
    const facts = (page.information || []).map((fact) => `<li><span>${escapeHtml(fact.label)}</span><b>${escapeHtml(fact.value)}</b></li>`).join("");
    return `<section class="wb-information-page"><div class="wb-information-card"><h2>${escapeHtml(page.informationTitle || "Information")}</h2><ul>${facts}</ul></div><ol class="wb-information-questions">${questions}</ol></section>`;
  }

  function changeOnePart(page) {
    return `<ol class="wb-change-list">${page.items.map((item, index) => `<li><span class="wb-template-number">${index + 1}.</span><p class="wb-change-source">${escapeHtml(item.source)}</p><p class="wb-change-direction">${escapeHtml(item.directive)}</p>${answerLines(1)}</li>`).join("")}</ol>`;
  }

  function completeInformation(page) {
    const cards = (page.cards || []).map((card) => `<section><h3>${escapeHtml(card.title)}</h3>${(card.fields || []).map((field) => `<p><strong>${escapeHtml(field.label)}:</strong><i></i></p>`).join("")}</section>`).join("");
    return `<section class="wb-complete-info">${dialogueBlock(page.dialogueLines)}<div class="wb-info-cards">${cards}</div></section>`;
  }

  function pageBody(page) {
    if (page.type === "passage_fill") {
      let n=0;
      return '<div class="wb-word-bank"><strong>Word Bank</strong>'+page.bank.map(w=>'<span>'+escapeHtml(w)+'</span>').join("")+'</div><p class="wb-sport-story">'+page.lines.map(line=>escapeHtml(line).replace(/\[[^\]]+\]/g,()=> '('+(++n)+') ______')).join(" ")+'</p><ol class="wb-sport-blanks">'+page.items.map(()=>'<li>'+answerLines(1)+'</li>').join("")+'</ol>';
    }
    if (page.type.startsWith("lesson_workshop_") || page.type === "lesson_application_check") return practiceRows(page.items,0,false);
    if (page.type === "matching") return matching(page);
    if (page.type === "sport_passage") return '<p class="wb-sport-story">' + page.items.map((item,i)=>escapeHtml(item.prompt).replace("___","("+ (i+1) +") ______")).join(" ") + '</p><ol class="wb-sport-blanks">' + page.items.map(()=>'<li>'+answerLines(1)+'</li>').join("")+'</ol>';
    if (page.type === "order_match") return '<div class="wb-match-bank">' + page.bank.map((s,i)=>'<div>'+String.fromCharCode(65+i)+'. '+escapeHtml(s)+'</div>').join("")+'</div><ol class="wb-sport-order">'+page.items.map(item=>'<li>〔　〕 '+escapeHtml(item.prompt)+answerLines(1)+'</li>').join("")+'</ol>';
    if (page.type === "circle_draw") return '<ol class="wb-sport-circle">'+page.items.map(item=>'<li>'+escapeHtml(item.prompt)+'</li>').join("")+'</ol><div class="wb-draw-boxes">'+page.drawLabels.map(label=>'<div>'+escapeHtml(label)+'</div>').join("")+'</div>';
    if (page.type === "read_and_check") return readAndCheck(page);
    if (page.type === "choose_next_line") return contextChoicePage(page, "contextLines");
    if (page.type === "which_sentence_not_fit") return contextChoicePage(page, "situationLines");
    if (page.type === "put_dialogue_in_order") return dialogueOrder(page);
    if (page.type === "read_find_mistake") return findDialogueMistake(page);
    if (page.type === "use_information") return useInformation(page);
    if (page.type === "change_one_part") return changeOnePart(page);
    if (page.type === "complete_information") return completeInformation(page);
    if (page.type === "reading_cloze") return readingCloze(page);
    if (page.type === "reading_comprehension") return readingComprehension(page);
    if (page.type === "story_cloze") return storyCloze(page);
    if (page.type === "chain_questions") return chainQuestions(page);
    if (page.layout === "locked_template") return lockedTemplateBody(page);
    if (page.type === "picture_sentence" || page.type === "write_answer") return `<ol class="wb-picture-list">${page.items.map(pictureSentence).join("")}</ol>`;
    if (page.type === "multiple_choice") return multipleChoice(page);
    if (page.type === "big_picture") return bigPicture(page);
    return `<ol class="wb-question-list">${page.items.map(standardItem).join("")}</ol>`;
  }

  function worksheetHeader(lesson, page, index, total) {
    return `<header class="wb-header"><div class="wb-name"><span>Name: ____________________</span><span>Date: ______________</span></div><div class="wb-title-row"><span class="wb-day">DAY ${escapeHtml(lesson.worksheet.day)}</span><div><p>${escapeHtml(lesson.bookTitle)} · ${escapeHtml(lesson.unitTitle)}</p><h1>${escapeHtml(page.title)}</h1></div><span class="wb-page-count">${index + 1} / ${total}</span></div><p class="wb-instruction">★ ${escapeHtml(page.instruction)}</p></header>`;
  }

  function lockedTemplateHeader(lesson, page, index, total) {
    const unitLabel = lesson.isReview && lesson.reviewRange ? `Review ${lesson.reviewRange}` : lesson.unitTitle;
    return `<header class="wb-template-header"><h1>${escapeHtml(page.title)}</h1><div class="wb-template-name"><span>Name:</span><i></i></div><p>${escapeHtml(page.instruction)}</p><small>${escapeHtml(lesson.bookTitle)} · ${escapeHtml(unitLabel)} · Day ${escapeHtml(lesson.worksheet.day)} · ${index + 1}/${total}</small></header>`;
  }

  function studentPage(lesson, page, index, total) {
    const locked = page.layout === "locked_template";
    return `<section class="workbook-page${locked ? " wb-locked-template" : ""}${lesson.isReview ? " wb-review-template" : ""}" data-worksheet-type="${escapeHtml(page.type)}">${locked ? lockedTemplateHeader(lesson, page, index, total) : worksheetHeader(lesson, page, index, total)}<main>${pageBody(page)}</main><footer><span>English Teaching Player Workbook</span><span>${escapeHtml(page.skill || "Think · Write · Check")}</span></footer></section>`;
  }

  function practiceRows(items,start,compact) {
    const labels={circle:"Circle",fix:compact?"Correct the word":"Correct",build:"Put in order",fill:"Fill in am, is or are"};
    return '<ol class="wb-practice-rows" start="'+(start+1)+'">'+items.map(item=>'<li><strong>'+labels[item.task]+': </strong>'+escapeHtml(item.prompt)+(item.task==="build" || item.task==="fix"?answerLines(1):'')+'</li>').join("")+'</ol>';
  }

  function answerPage(lesson, pages) {
    return `<section class="workbook-page workbook-key"><header><p>TEACHER MODE</p><h1>${escapeHtml(lesson.bookTitle)} · ${escapeHtml(lesson.unitTitle)} · Day ${escapeHtml(lesson.worksheet.day)}</h1></header><div class="wb-key-grid">${pages.map((page, pageIndex) => `<section><h2>${(page.sheetIndex ?? pageIndex) + 1}. ${escapeHtml(page.title)}</h2><ol>${page.items.map((item) => `<li>${escapeHtml(item.expectedAnswer || item.answer || "Answers may vary.")}</li>`).join("")}</ol></section>`).join("")}</div></section>`;
  }

  window.WorksheetComponents = { escapeHtml, studentPage, answerPage };
})();
