import { AIB_C01_COMMUNITY_COMMIT, AIB_C01_COMMUNITY_REPOSITORY, certificationById } from "../shared/constants.ts";
import type { AttemptResult, ContentSection, StudyLocale } from "../shared/types.ts";
import { PUBLIC_CONTENT } from "../server/public-content.ts";
import { localizeContentSections, localizedDomainName } from "./localization/content.pt-BR.ts";

interface FocusItem {
  domain: string;
  objectives: string[];
  missedTopics: string[];
  lowConfidenceTopics: string[];
  flaggedQuestions: FlaggedQuestionFocus[];
  flaggedObjectives: string[];
  flaggedTopics: string[];
  reviewPriority: "highest" | "high" | "review" | "normal";
}

export interface FlaggedQuestionFocus {
  questionId: string;
  domain: string;
  domainId: number;
  objective: string;
  stem: string;
  confidence: "low" | "medium" | "high" | null;
  answered: boolean;
  correct: boolean | null;
  sources: string[];
  provenance?: {
    packId: string;
    upstreamId?: string;
    repository?: string;
    sourcePath?: string;
    commitSha?: string;
    license?: string;
    validationStatus?: string;
  };
  priority: "highest" | "high" | "review";
}

function buildFocus(result: AttemptResult): FocusItem[] {
  const certification = certificationById(result.certificationId);
  return result.domainScores.map((score) => {
    const questions = result.questions.filter(
      (question) => question.scored && question.domainId === score.domainId,
    );
    const missed = questions.filter((question) => !question.feedback.correct);
    const lowConfidence = questions.filter(
      (question) => question.confidence === "low",
    );
    const domain = certification.domains.find((item) => item.id === score.domainId);
    const flaggedQuestions = questions
      .filter((question) => question.flagged)
      .map((question): FlaggedQuestionFocus => {
        const answered = question.response !== null && (Array.isArray(question.response) ? question.response.length > 0 : Object.keys(question.response).length > 0);
        const correct = question.feedback ? question.feedback.correct : null;
        const priority = !answered || correct === false ? "highest" : question.confidence === "low" ? "high" : "review";
        return {
          questionId: question.id,
          domain: domain?.title ?? "Study topic",
          domainId: score.domainId,
          objective: question.objective,
          stem: question.stem,
          confidence: question.confidence,
          answered,
          correct,
          sources: question.sources,
          provenance: question.provenance
            ? { packId: question.packId, ...question.provenance }
            : question.packId.startsWith("community-aib-c01-")
              ? {
                  packId: question.packId,
                  repository: AIB_C01_COMMUNITY_REPOSITORY,
                  sourcePath: question.sources.find((source) => source.includes("/data/d"))?.split(`/${AIB_C01_COMMUNITY_COMMIT}/`)[1],
                  commitSha: AIB_C01_COMMUNITY_COMMIT,
                  license: "MIT, Copyright © 2026 zghanw",
                  validationStatus: "upstream-maintained",
                }
              : { packId: question.packId },
          priority,
        };
      })
      .sort((a, b) => ({ highest: 0, high: 1, review: 2 }[a.priority] - { highest: 0, high: 1, review: 2 }[b.priority]));
    const flaggedObjectives = uniqueText(flaggedQuestions.map((question) => question.objective));
    const reviewPriority = flaggedQuestions[0]?.priority ?? (missed.length > 0 ? "normal" : "review");
    return {
      domain: domain?.title ?? "Study topic",
      objectives: uniqueText(missed.map((question) => question.objective)),
      missedTopics: uniqueText(missed.map((question) => question.stem)),
      lowConfidenceTopics: uniqueText(lowConfidence.map((question) => question.stem)),
      flaggedQuestions,
      flaggedObjectives,
      flaggedTopics: flaggedObjectives,
      reviewPriority,
    };
  });
}

export function flaggedFocus(result: AttemptResult): FlaggedQuestionFocus[] {
  return buildFocus(result).flatMap((item) => item.flaggedQuestions);
}

function uniqueText(items: Array<string | null | undefined>): string[] {
  return [...new Set(items.filter((item): item is string => Boolean(item?.trim())).map((item) => item.trim()))];
}

function communityAttribution(result: AttemptResult, locale: StudyLocale): string {
  const sourcePrefix = `${AIB_C01_COMMUNITY_REPOSITORY}/blob/${AIB_C01_COMMUNITY_COMMIT}/`;
  if (!result.questions.some((question) => question.sources.some((source) => source.startsWith(sourcePrefix)))) return "";
  const licenseUrl = `${AIB_C01_COMMUNITY_REPOSITORY}/blob/${AIB_C01_COMMUNITY_COMMIT}/LICENSE`;
  return locale === "pt-BR"
    ? `## Atribuição de conteúdo de terceiros\n\nEsta sessão inclui questões de [zghanw/aws-ai-business-strategist](${AIB_C01_COMMUNITY_REPOSITORY}) no commit [${AIB_C01_COMMUNITY_COMMIT}](${AIB_C01_COMMUNITY_REPOSITORY}/commit/${AIB_C01_COMMUNITY_COMMIT}), sob licença [MIT](${licenseUrl}), Copyright © 2026 zghanw. Este aplicativo de estudo e o repositório de origem são independentes e não têm vínculo nem endosso da Amazon Web Services.`
    : `## Third-party content attribution\n\nThis session includes questions from [zghanw/aws-ai-business-strategist](${AIB_C01_COMMUNITY_REPOSITORY}) at commit [${AIB_C01_COMMUNITY_COMMIT}](${AIB_C01_COMMUNITY_REPOSITORY}/commit/${AIB_C01_COMMUNITY_COMMIT}), under the [MIT License](${licenseUrl}), Copyright © 2026 zghanw. This study app and the upstream repository are independent and are not affiliated with or endorsed by Amazon Web Services.`;
}

function reviewIndex(result: AttemptResult, locale: StudyLocale): string {
  const certification = certificationById(result.certificationId);
  const content: ContentSection[] = PUBLIC_CONTENT.filter(section => section.certificationId === result.certificationId);
  const localized = localizeContentSections(content, locale);
  const weakDomainIds = new Set(result.questions
    .filter((question) => question.scored && (!question.feedback.correct || question.flagged || question.confidence === "low"))
    .map((question) => question.domainId));
  const rows = [...weakDomainIds].map((domainId) => {
    const section = localized.find((item) => item.domainId === domainId);
    const domain = certification.domains.find((item) => item.id === domainId);
    const name = domain ? (locale === "pt-BR" ? localizedDomainName(result.certificationId, domainId, domain.title) : domain.title) : (locale === "pt-BR" ? "Tema de estudo" : "Study topic");
    const questions = result.questions.filter((question) => question.scored && question.domainId === domainId && (
      !question.feedback.correct || question.flagged || question.confidence === "low"
    ));
    const concepts = uniqueText([
      ...(section?.theory.map((item) => item.title) ?? []),
      ...(section?.topics ?? []),
      ...(section?.comparisons.map((item) => item.label) ?? []),
    ]);
    const objectives = uniqueText(questions.map((question) => question.objective));
    const references = questions.map((question) => {
      const signals = [
        !question.feedback.correct ? (locale === "pt-BR" ? "incorreta" : "missed") : "",
        question.flagged ? (locale === "pt-BR" ? "marcada" : "flagged") : "",
        question.confidence === "low" ? (locale === "pt-BR" ? "baixa confiança" : "low confidence") : "",
      ].filter(Boolean).join(", ");
      return `- \`${question.id}\` — ${signals || (locale === "pt-BR" ? "revisar" : "review")}`;
    });
    return `### ${name} (${locale === "pt-BR" ? "domínio" : "domain"} ${domainId})\n\n${locale === "pt-BR" ? "Objetivos" : "Objectives"}: ${objectives.length ? objectives.join(", ") : (locale === "pt-BR" ? "veja os conceitos abaixo" : "see concepts below")}\n\n${locale === "pt-BR" ? "Conceitos e termos" : "Concepts and search terms"}: ${concepts.join("; ")}\n\n${locale === "pt-BR" ? "Referências de questões para localizar no app" : "Question references to locate in the app"}:\n${references.length ? references.join("\n") : (locale === "pt-BR" ? "- Nenhuma questão marcada ou com baixa confiança." : "- No missed, flagged, or low-confidence questions.")}`;
  });
  if (!rows.length) return "";
  return `## ${locale === "pt-BR" ? "Índice de revisão e busca" : "Review and search index"}\n\n${locale === "pt-BR" ? "Use os códigos e termos abaixo para localizar os tópicos no material de estudo e as referências de questões no app. O relatório não inclui enunciados, alternativas ou respostas." : "Use the codes and terms below to find topics in the study material and question references in the app. This report does not include question wording, choices, or answers."}\n\n${rows.join("\n\n")}`;
}

export function buildAiStudyBrief(result: AttemptResult, locale: StudyLocale = "en", options: { includeNotes?: boolean } = {}): string {
  const certification = certificationById(result.certificationId);
  const pt = locale === "pt-BR";
  const domainTable = result.domainScores
    .map((score) => {
      const domain = certification.domains.find((item) => item.id === score.domainId);
      const title = domain ? (pt ? localizedDomainName(result.certificationId, domain.id, domain.title) : domain.title) : (pt ? "Tema de estudo" : "Study topic");
      return `| ${title} | ${score.correct}/${score.total} | ${score.percentage}% |`;
    })
    .join("\n");
  const recommendationText = uniqueText(result.recommendations).map((item) => `- ${pt ? localizeRecommendation(item, result.certificationId) : item}`).join("\n");
  const flaggedCount = result.questions.filter((question) => question.flagged).length;
  const notes = (options.includeNotes === false ? [] : result.questions).filter((question) => question.note?.trim()).map((question) =>
    `### ${pt ? "Questão" : "Question"} ${question.position} · \`${question.id}\`\n\n${question.note!.split(/\r?\n/).map((line) => `> ${line}`).join("\n")}`,
  );
  const priorityQuestions = result.questions.filter((question) => question.response !== null &&
    (!question.feedback.correct || question.confidence === "low"));
  const sections = localizeContentSections(PUBLIC_CONTENT, locale);
  const reviewDomains = certification.domains.flatMap((domain) => {
    const count = priorityQuestions.filter((question) => question.domainId === domain.id).length;
    if (!count) return [];
    const section = sections.find((item) => item.certificationId === certification.id && item.domainId === domain.id);
    const title = pt ? localizedDomainName(certification.id, domain.id, domain.title) : domain.title;
    const resources = uniqueText(section?.sources ?? []).filter((source) => /^https?:\/\/[^\s<>]+$/i.test(source)).slice(0, 3);
    return [
      `- **${title}** · ${count} ${pt ? "para revisar" : "to review"}`,
      ...(section?.topics.slice(0, 3).map((topic) => `  - ${topic}`) ?? []),
      ...resources.map((source) => `  - <${source}>`),
    ];
  });
  const optionalSections = [
    reviewDomains.length > 0 && `## ${pt ? "O que revisar a seguir" : "What to review next"}\n\n${reviewDomains.join("\n")}`,
    recommendationText && `## ${pt ? "Prioridades recomendadas" : "Recommended priorities"}\n\n${recommendationText}`,
    communityAttribution(result, locale),
    flaggedCount > 0 && `## ${pt ? "Marcadas para revisão focada" : "Flagged for focused review"}\n\n${pt ? `Você marcou ${flaggedCount} ${flaggedCount === 1 ? "item" : "itens"} para revisar melhor no app.` : `You flagged ${flaggedCount} item${flaggedCount === 1 ? "" : "s"} for a closer review in the app.`}`,
    reviewIndex(result, locale),
    notes.length > 0 && `## ${pt ? "Suas anotações" : "Your question notes"}\n\n${notes.join("\n\n")}`,
  ].filter(Boolean).join("\n\n");
  if (pt) {
    return `# Relatório de estudo — ${certification.shortName}

Gerado em: ${new Date().toISOString()}
Sessão: ${result.mode === "simulation" ? "simulado" : "prática"}
Percentual bruto de prática: ${result.score}/${result.scoredTotal} (${result.percentage}%)
Questões sem resposta: ${result.unanswered}
Indicador de preparo: ${readinessInPortuguese(result.readiness)}

> Este é um resultado local bruto de prática, não uma pontuação escalonada da AWS. O relatório não inclui gabarito nem enunciados de questões.

## Desempenho por tema

| Tema | Corretas | Resultado |
|---|---:|---:|
${domainTable}

${optionalSections}

## Pedido para um tutor de IA

Com base neste resumo de estudos para ${certification.shortName}:

1. Crie uma aula focada nos meus três temas mais frágeis.
2. Crie perguntas de recuperação ativa para as áreas recomendadas.
3. Elabore cenários originais, sem reproduzir questões de provas de certificação.
4. Explique cada conceito em linguagem simples e mantenha os nomes oficiais dos serviços AWS.
5. Inclua comparações entre serviços, armadilhas comuns da prova e uma regra de decisão fácil de lembrar para cada conceito.
6. Mantenha as respostas ocultas até o final.
7. Confira fatos da AWS que podem mudar na documentação oficial atual.

Não reproduza questões reais ou vazadas de provas de certificação.
`;
  }
  return `# ${certification.shortName} study report

Generated: ${new Date().toISOString()}
Session: ${result.mode}
Raw practice score: ${result.score}/${result.scoredTotal} (${result.percentage}%)
Unanswered: ${result.unanswered}
Readiness signal: ${result.readiness}

> This is a raw local practice result, not an AWS scaled score. It contains no answer key or question wording.

## Topic performance

| Topic | Correct | Score |
|---|---:|---:|
${domainTable}

${optionalSections}

## Request for an AI tutor

Using this ${certification.shortName} study brief:

1. Create a focused study lesson for my three weakest topics.
2. Create targeted recall prompts for the recommended review areas.
3. Generate new original scenarios without reproducing certification exam questions.
4. Explain each concept in plain language and preserve official AWS service names.
5. Include service comparisons, common exam traps, and one memorable decision rule per concept.
6. Keep answers hidden until the end.
7. Validate time-sensitive AWS facts against current official AWS documentation.

Do not reproduce real or leaked certification questions.
`;
}

export function localizeRecommendation(item: string, certificationId: AttemptResult["certificationId"]): string {
  if (item === "Maintain mixed retrieval practice across all domains") return "Mantenha a prática de recuperação ativa variada entre todos os domínios.";
  if (item === "Review this study topic") return "Revise este tema de estudo.";
  const match = /^Review (.+)$/.exec(item);
  if (!match) return item;
  const certification = certificationById(certificationId);
  const domain = certification.domains.find((candidate) => candidate.title === match[1]);
  return `Revise ${domain ? localizedDomainName(certificationId, domain.id, domain.title) : match[1]}`;
}

function readinessInPortuguese(readiness: AttemptResult["readiness"]): string {
  if (readiness === "strong") return "boa base para a primeira tentativa";
  if (readiness === "developing") return "em desenvolvimento";
  return "precisa de revisão";
}

export function buildResultJson(result: AttemptResult): string {
  const certification = certificationById(result.certificationId);
  const flagged = flaggedFocus(result);
  const includesAibCommunityQuestions = result.questions.some((question) => question.sources.some((source) => source.startsWith(`${AIB_C01_COMMUNITY_REPOSITORY}/blob/${AIB_C01_COMMUNITY_COMMIT}/`)));
  const safeResult = {
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    certification: `${certification.name} (${certification.shortName})`,
    note: "Raw local practice result; not an AWS scaled score.",
    thirdPartyAttributions: includesAibCommunityQuestions ? [{
      repository: AIB_C01_COMMUNITY_REPOSITORY,
      commit: AIB_C01_COMMUNITY_COMMIT,
      license: "MIT",
      copyright: "Copyright © 2026 zghanw",
      licenseUrl: `${AIB_C01_COMMUNITY_REPOSITORY}/blob/${AIB_C01_COMMUNITY_COMMIT}/LICENSE`,
      disclaimer: "This study app and the upstream repository are independent and are not affiliated with or endorsed by Amazon Web Services.",
    }] : [],
    summary: {
      mode: result.mode,
      score: result.score,
      scoredTotal: result.scoredTotal,
      percentage: result.percentage,
      unanswered: result.unanswered,
      readiness: result.readiness,
    },
    domainScores: result.domainScores,
    recommendations: result.recommendations,
    flaggedFocus: {
      totalQuestions: flagged.length,
      highestPriorityObjectives: [...new Set(flagged.filter((item) => item.priority === "highest").map((item) => item.objective))],
      questions: flagged,
      topics: [...new Set(flagged.map((item) => item.objective))],
    },
    focus: buildFocus(result),
  };
  return JSON.stringify(safeResult, null, 2);
}

export function downloadText(
  filename: string,
  content: string,
  type: string,
): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
