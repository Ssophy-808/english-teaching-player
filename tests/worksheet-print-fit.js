// Headless layout check for the real print stylesheet. No generated files.
const { chromium } = require(process.env.ETP_PLAYWRIGHT || "playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
(async () => {
  const browser = await chromium.launch({channel:"chrome",headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1200,height:900}});
    await page.goto(pathToFileURL(path.resolve(__dirname,"../index.html")).href);
    await page.emulateMedia({media:"print"});
    const report = await page.evaluate(async () => {
      document.body.classList.add("printing-worksheet");
      const host = document.getElementById("worksheet-preview");
      document.getElementById("worksheet-modal").hidden=false;
      let sheets=0;
      const errors=[];
      for (const book of window.COURSE_CATALOG) for (const unit of book.units) for (const lesson of unit.lessons) {
        const pages=lesson.worksheet.pages;
        host.innerHTML=pages.map((p,i)=>WorksheetComponents.studentPage(lesson,p,i,pages.length)).join("");
        await Promise.all([...host.querySelectorAll("img")].map(img=>img.decode().catch(()=>{})));
        for (const [i,sheet] of [...host.children].entries()) {
          sheets++;
          const box=sheet.getBoundingClientRect();
          const end=sheet.querySelector("main").getBoundingClientRect().bottom;
          if (!box.height || end > box.bottom-10)
            errors.push([book.id,unit.id,lesson.worksheet.day,i+1,pages[i].type,Math.round(end-box.bottom)]);
        }
      }
      return {sheets,overflow:errors.length,examples:errors.slice(0,16)};
    });
    console.log(JSON.stringify(report));
    if(report.overflow) process.exitCode=1;
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
