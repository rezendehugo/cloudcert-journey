function answerCurrentQuestion() {
  cy.get(".question-panel").then(($panel) => {
    if ($panel.find(".answer").length) {
      cy.wrap($panel).find(".answer").first().click();
    } else if ($panel.find(".ordering-input").length) {
      cy.contains("button", "Confirm this order").click();
    } else {
      cy.get(".matching-list select").each(($select, index) => {
        cy.wrap($select).select(index + 1);
      });
    }
  });
}

describe("static learner experience", () => {
  beforeEach(() => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".jump-back-grid").should("be.visible");
    cy.contains("button", "About & licenses").click();
    cy.window().then((win) => cy.stub(win, "confirm").returns(true));
    cy.contains("button", "Clear study history").click();
    cy.contains("Study history cleared.").should("be.visible");
    cy.get("button[aria-label='Close about and licenses']").click();
  });

  it("queues a low-confidence answer and remembers the next review after reload", () => {
    cy.get(".main-toolbar select[aria-label='Certification']").select("clf-c02");
    cy.contains("button", /Mixed practice/).click();
    answerCurrentQuestion();
    cy.get(".question-footer select").select("low");
    cy.get(".session-header").contains("button", /^Submit$/).click();
    cy.contains("button", "Submit now").click();
    cy.contains("button", "Export to Anki").click();
    cy.get(".anki-preview").should("contain.text", "Cards ready (1)");
    cy.get(".anki-preview input[type=checkbox]").should("not.be.checked");
    cy.contains("summary", "Preview one card").click();
    cy.get(".anki-preview dd").should("have.length", 2);
    cy.contains("button", "Open review queue").click();
    cy.get(".study-today").should("contain.text", "1 due for review");
    cy.contains("button", "Start review").click();
    cy.get(".question-panel .answer-list").should("not.exist");
    cy.contains("button", "Reveal answer controls").click();
    answerCurrentQuestion();
    cy.contains("button", "Check answer").click();
    cy.contains("Next review on").should("be.visible");
    cy.contains("button", "Finish review").click();
    cy.reload();
    cy.get(".study-today").should("contain.text", "Next review on");
  });

  it("restores the focus timer and starts the break after expiry", () => {
    cy.clock(Date.now(), ["Date", "setInterval", "clearInterval"]);
    cy.get(".study-today .focus-timer").should("not.exist");
    cy.get(".main-toolbar .focus-timer-trigger").should("have.attr", "aria-expanded", "false").click();
    cy.get(".focus-timer").contains("button", /^Start$/).click();
    cy.tick(60_000);
    cy.get(".focus-timer [role=timer]").should("have.text", "24:00");
    cy.get(".focus-timer").contains("button", "Pause").click();
    cy.reload();
    cy.get(".focus-timer [role=timer]").should("have.text", "24:00");
    cy.get(".main-toolbar .focus-timer-trigger").click();
    cy.get(".focus-timer").contains("button", "Resume").click();
    cy.tick(24 * 60_000);
    cy.get(".focus-timer").contains("button", "Start break").click();
    cy.get(".focus-timer [role=timer]").should("have.text", "5:00");
  });

  it("previews lesson topic cards for Anki in Portuguese", () => {
    cy.get(".main-toolbar select.language-switch").select("pt-BR");
    cy.get("nav button[aria-label='Aprender']").click({ force: true });
    cy.contains("button", "Exportar para o Anki").click();
    cy.get(".anki-preview").contains(/Cartões disponíveis \([1-9][0-9]*\)/).should("be.visible");
    cy.contains("summary", "Ver um cartão").click();
    cy.get(".anki-preview dd").first().should("contain.text", "Como você explicaria");
  });

  it("saves answers and notes across reload, then scores a practice session", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".jump-back-grid").should("be.visible");
    cy.viewport(1200, 680);
    cy.scrollTo("topLeft", { duration: 0 });
    cy.screenshot("cloudcert-home", { capture: "viewport" });
    cy.viewport(1440, 900);
    cy.get(".jump-back-grid").contains("button", "Practice").click();
    cy.contains("button", "Start practice").click();
    answerCurrentQuestion();
    cy.get(".question-footer .note-toggle").click();
    cy.get("#question-note").type("Review this topic");
    cy.contains(".question-notes [role=status]", "Note saved.").should("be.visible");
    cy.reload();
    cy.contains("button", "Resume").click();
    cy.get(".session-progress-summary").should("contain.text", "1/");
    cy.get(".question-footer .note-toggle").click();
    cy.get("#question-note").should("have.value", "Review this topic");
    cy.get(".session-header").contains("button", /^Submit$/).click();
    cy.contains("button", "Submit now").click();
    cy.contains("Practice complete").should("be.visible");
    cy.reload();
    cy.get("nav button[aria-label=Results]").click({ force: true });
    cy.contains("Practice complete").should("be.visible");
  });

  it("runs a timed simulation without calling an API", () => {
    cy.intercept("**/api/**", () => { throw new Error("Static app called an API"); });
    cy.reload();
    cy.get(".jump-back-grid").contains("button", /simulation/i).click();
    cy.contains("button", /Begin .*minute simulation/).click();
    cy.get(".session-status .timer").should("be.visible");
    answerCurrentQuestion();
    cy.get(".session-progress-summary").should("contain.text", "1/");
    cy.get(".question-scrubber").focus().type("{rightarrow}");
    cy.get(".question-scrubber").should("have.attr", "aria-valuenow", "2");
  });

  it("preserves Portuguese and resolves license links under the project path", () => {
    cy.get("select.language-switch").first().select("pt-BR");
    cy.get("select.language-switch").first().should("have.value", "pt-BR");
    cy.reload();
    cy.get("html").should("have.attr", "lang", "pt-BR");
    cy.contains("button", "Sobre e licenças").click();
    const base = new URL(Cypress.config("baseUrl") as string);
    cy.contains("a", "CloudCertPrep MIT License").should("have.attr", "href", `${base.pathname.replace(/\/$/, "")}/licenses/cloudcertprep-mit.txt`);
  });
});

describe("compact study toolbar", () => {
  it("persists certification and atmosphere alongside language", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select[aria-label='Certification']").select("saa-c03");
    cy.get(".main-toolbar .atmosphere-toggle").click();
    cy.reload();
    cy.get(".main-toolbar select[aria-label='Certification']").should("have.value", "saa-c03");
    cy.get(".main-toolbar .atmosphere-toggle").should("have.attr", "aria-label").and("contain", "Dusk");
  });
});

describe("Solutions Architect icon", () => {
  it("uses the drafting compass in cards and the selector", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.contains("button.certification-card", "SAA-C03").find("[data-icon-shape='drafting-compass']").should("exist");
    cy.get(".main-toolbar select[aria-label='Certification']").select("saa-c03");
    cy.get(".certification-selector [data-certification-icon='saa-c03']").should("be.visible");
  });
});

describe("responsive study layouts", () => {
  for (const width of [1440, 1024, 768, 375, 320]) {
    it(`keeps the home and session usable at ${width}px`, () => {
      cy.viewport(width, 850);
      cy.visit(Cypress.config("baseUrl") as string);
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth + 1);
      });
      cy.get(".main-toolbar select").should("have.length", 2);
      cy.get(".certification-card").should("have.length", 4);
      cy.contains("button", "About & licenses").click();
      cy.get(".about-dialog").should("be.visible");
      cy.get(".about-close").click();
      cy.get(".jump-back-grid").contains("button", /simulation/i).click();
      cy.contains("button", /Begin .*minute simulation/).click();
      cy.get(".question-panel").should("be.visible");
      cy.document().then((doc) => {
        expect(doc.documentElement.scrollWidth).to.be.at.most(doc.documentElement.clientWidth + 1);
      });
      cy.get(".map-trigger").click();
      cy.get(".question-map-drawer").should("be.visible");
      cy.get(".map-close").click();
    });
  }
});

describe("certification overview heading", () => {
  it("shows the full selected certification name in both languages on a narrow screen", () => {
    cy.viewport(320, 850);
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select[aria-label='Certification']").select("aib-c01");
    cy.get(".study-overview-heading").should("contain.text", "AWS Certified AI Business Strategist");
    cy.get(".main-toolbar select.language-switch").select("pt-BR");
    cy.get(".study-overview-heading").should("contain.text", "AWS Certified AI Business Strategist").and(($heading) => {
      const heading = $heading[0]!;
      expect(heading.scrollWidth).to.be.at.most(heading.clientWidth + 1);
    });
  });
});

describe("Solutions Architect simulation layout", () => {
  it("fits the simulation title and question count on a narrow screen in both languages", () => {
    cy.viewport(320, 850);
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select[aria-label='Certification']").select("saa-c03");
    cy.get(".jump-back-grid").contains("button", /simulation/i).click();
    cy.contains(".simulation-page h1", "AWS Certified Solutions Architect – Associate").should("be.visible");
    cy.get(".exam-question-count").should("contain.text", "65").and("contain.text", "questions");
    cy.get(".main-toolbar select.language-switch").select("pt-BR");
    cy.contains(".simulation-page h1", "AWS Certified Solutions Architect – Associate").should("be.visible");
    cy.get(".exam-question-count").should("contain.text", "questões");
    cy.get(".simulation-page").should(($page) => {
      const page = $page[0]!;
      for (const element of page.querySelectorAll<HTMLElement>(".page-header h1, .simulation-setup")) {
        expect(element.scrollWidth).to.be.at.most(element.clientWidth + 1);
        expect(element.getBoundingClientRect().right).to.be.at.most(page.getBoundingClientRect().right);
      }
    });
  });
});

describe("upstream credits", () => {
  it("links to the original banks and their practice sites", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.contains("button", "About & licenses").click();
    cy.get(".about-dialog").within(() => {
      cy.contains("a", "CloudCertPrep repository").should("have.attr", "href", "https://github.com/nastaso/cloudcertprep");
      cy.contains("a", "AI Business Strategist practice").should("have.attr", "href", "https://zghanw.github.io/aws-ai-business-strategist/");
      cy.contains("a", "Solutions Architect practice").should("have.attr", "href", "https://zghanw.github.io/aws-solutions-architect-associate/");
    });
  });
});

describe("Solutions Architect language notice", () => {
  it("never displays the English availability notice in a Portuguese session", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select[aria-label='Certification']").select("saa-c03");
    cy.get(".jump-back-grid").contains("button", /simulation/i).click();
    cy.contains("button", /Begin .*minute simulation/).click();
    cy.get(".session-header select.language-switch").select("pt-BR");
    cy.get(".question-panel").should("be.visible");
    cy.get(".session-locale-notice").should("not.exist");
    cy.contains("As questões SAA-C03 estão disponíveis em inglês.").should("not.exist");
    cy.reload();
    cy.contains("button", "Retomar").click();
    cy.get(".question-panel").should("be.visible");
    cy.get(".session-locale-notice").should("not.exist");
  });

  it("keeps the corresponding notice off the Portuguese lessons screen", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select[aria-label='Certification']").select("saa-c03");
    cy.get(".main-toolbar select.language-switch").select("pt-BR");
    cy.get("nav button[aria-label='Aprender']").click({ force: true });
    cy.get("[role=tablist]").should("be.visible");
    cy.contains("As lições e questões SAA-C03 estão disponíveis em inglês.").should("not.exist");
  });
});

describe("automatic notes and report export", () => {
  it("recovers a pending edit after reload and saves a cleared note", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".jump-back-grid").contains("button", "Practice").click();
    cy.contains("button", "Start practice").click();
    cy.get(".note-toggle").click();
    cy.clock(Date.now(), ["setTimeout", "clearTimeout"]).as("noteClock");
    cy.get("#question-note").type("Pending recovery");
    cy.window().then((win) => {
      expect(Object.keys(win.localStorage).some((key) => key.includes(":note-draft:"))).to.equal(true);
    });
    cy.get("@noteClock").then((clock: unknown) => (clock as { restore: () => void }).restore());
    cy.reload();
    cy.contains("button", "Resume").click();
    cy.get(".note-toggle").click();
    cy.get("#question-note").should("have.value", "Pending recovery").clear();
    cy.contains(".question-notes [role=status]", "Notes save automatically.").should("be.visible");
    cy.reload();
    cy.contains("button", "Resume").click();
    cy.get(".note-toggle").click();
    cy.get("#question-note").should("have.value", "");
  });

  it("shows localized automatic note status", () => {
    cy.visit(Cypress.config("baseUrl") as string);
    cy.get(".main-toolbar select.language-switch").select("pt-BR");
    cy.get(".jump-back-grid").contains("button", /Praticar/i).click();
    cy.contains("button", /Começar a prática/).click();
    cy.get(".note-toggle").click();
    cy.get("#question-note").type("Revisar conceitos");
    cy.contains(".question-notes [role=status]", "Anotação salva.").should("be.visible");
  });

  for (const mode of ["practice", "simulation"] as const) {
    it(`autosaves and exports notes for ${mode}`, () => {
      cy.visit(Cypress.config("baseUrl") as string);
      cy.get(".jump-back-grid").contains("button", new RegExp(mode, "i")).click();
      cy.contains("button", mode === "practice" ? "Start practice" : /Begin .*minute simulation/).click();
      cy.get(".question-footer .note-toggle").click();
      cy.get("#question-note").type("Review architecture tradeoffs");
      cy.contains(".question-notes [role=status]", "Note saved.").should("be.visible");
      cy.contains("button", "Save note").should("not.exist");
      cy.get(".question-footer").contains("button", /^Next$/).click();
      cy.get(".question-footer .note-toggle").click();
      cy.get(".question-footer").contains("button", /^Previous$/).click();
      cy.get(".question-footer .note-toggle").then(($toggle) => {
        if ($toggle.attr("aria-expanded") !== "true") cy.wrap($toggle).click();
      });
      cy.get("#question-note").should("have.value", "Review architecture tradeoffs");
      cy.get(".session-header").contains("button", /^Submit$/).click();
      cy.contains("button", "Submit now").click();
      cy.contains(mode === "practice" ? "Practice complete" : "Simulation complete").should("be.visible");
      cy.get("[data-testid=include-report-notes]").should("be.checked");
      cy.window().then((win) => {
        cy.stub(win.URL, "createObjectURL").returns("blob:report-test");
        cy.wrap(win.URL.createObjectURL).as("reportUrl");
      });
      cy.contains("button", "Download study report").click();
      cy.get("@reportUrl").then((stub: unknown) => {
        const blob = (stub as sinon.SinonStub).firstCall.args[0] as Blob;
        return blob.text();
      }).should("contain", "Review architecture tradeoffs");
      cy.get("[data-testid=include-report-notes]").uncheck();
      cy.contains("button", "Download study report").click();
      cy.get("@reportUrl").then((stub: unknown) => {
        const blob = (stub as sinon.SinonStub).secondCall.args[0] as Blob;
        return blob.text();
      }).should("not.contain", "Review architecture tradeoffs");
    });
  }
});
