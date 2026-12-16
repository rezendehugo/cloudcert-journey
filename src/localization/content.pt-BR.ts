import type { LearnerContentSection } from "../api.ts";
import { AIB_LESSONS_PT_BR } from "./aib-content.pt-BR.ts";
export const localizedDomainNames: Record<string, string> = {
  "aif-c01:1": "Fundamentos de IA e aprendizado de máquina (AI and ML fundamentals)",
  "aif-c01:2": "Conceitos de IA generativa (Generative AI concepts)",
  "aif-c01:3": "Aplicações de modelos de base (Foundation model applications)",
  "aif-c01:4": "IA responsável (Responsible AI)",
  "aif-c01:5": "Segurança e governança de IA (AI security and governance)",
  "clf-c02:1": "Conceitos de nuvem (Cloud Concepts)",
  "clf-c02:2": "Segurança e conformidade (Security and Compliance)",
  "clf-c02:3": "Tecnologia e serviços de nuvem (Cloud Technology and Services)",
  "clf-c02:4": "Faturamento, preços e suporte (Billing, Pricing, and Support)",
  "saa-c03:1": "Projetar arquiteturas seguras",
  "saa-c03:2": "Projetar arquiteturas resilientes",
  "saa-c03:3": "Projetar arquiteturas de alto desempenho",
  "saa-c03:4": "Projetar arquiteturas com custos otimizados",
  "aib-c01:1": "Fundamentos e letramento em IA",
  "aib-c01:2": "Estratégia de IA e geração de valor para o negócio",
  "aib-c01:3": "Governança de IA e liderança em IA responsável",
  "aib-c01:4": "Prontidão organizacional, liderança e transformação com IA",
};

const localizedDomainSummaries: Record<string, string> = {
  "aif-c01:1": "Termos fundamentais de IA, métodos de aprendizado, casos de uso, ciclo de vida, métricas e serviços gerenciados de IA da AWS.",
  "aif-c01:2": "Modelos de base (foundation models), tokens, embeddings, contexto, agentes, capacidades, limitações e custos.",
  "aif-c01:3": "Seleção de modelos, RAG, engenharia de prompts, agentes, personalização, avaliação e bancos vetoriais.",
  "aif-c01:4": "Equidade (fairness), transparência, explicabilidade, robustez, supervisão humana e projeto responsável.",
  "aif-c01:5": "IAM, criptografia, privacidade, governança, auditabilidade, guardrails e mitigação de alucinações.",
  "clf-c02:1": "Valor da nuvem, migração, princípios de arquitetura, elasticidade, disponibilidade e economia da nuvem.",
  "clf-c02:2": "Modelo de responsabilidade compartilhada, IAM, segurança, governança, conformidade, criptografia e proteção.",
  "clf-c02:3": "Infraestrutura AWS, computação, armazenamento, bancos de dados, redes, análise, AI/ML, implantação e operação.",
  "clf-c02:4": "Modelos de preço, ferramentas de custos, orçamentos, planos de suporte, recursos técnicos e assistência para contas.",
  "saa-c03:1": "Projete acesso seguro, workloads e proteção de dados.",
  "saa-c03:2": "Projete arquiteturas resilientes, desacopladas e de alta disponibilidade.",
  "saa-c03:3": "Escolha computação, armazenamento, redes e bancos de dados de alto desempenho.",
  "saa-c03:4": "Selecione serviços de armazenamento, computação, bancos de dados e rede com custos eficientes.",
  "aib-c01:1": "Aplique conceitos de IA, tipos de solução, técnicas de IA generativa e recursos da AWS em decisões estratégicas.",
  "aib-c01:2": "Priorize oportunidades, elabore casos de negócio, meça o ROI e vincule investimentos em IA a resultados de negócio.",
  "aib-c01:3": "Estabeleça a governança, gerencie riscos, cumpra obrigações regulatórias e lidere decisões sobre o uso responsável da IA.",
  "aib-c01:4": "Avalie a prontidão organizacional, lidere a mudança, desenvolva competências nas equipes e amplie a escala dos pilotos bem-sucedidos.",
};


export function localizedDomainName(id: string, domain: number, fallback: string) {
  return localizedDomainNames[`${id}:${domain}`] ?? fallback;
}
export function localizedDomainSummary(id: string, domain: number, fallback: string) {
  return localizedDomainSummaries[`${id}:${domain}`] ?? fallback;
}
export function hasLocalizedContentSection(section: LearnerContentSection) {
  return section.certificationId === "aib-c01" && Boolean(AIB_LESSONS_PT_BR[section.id]);
}
export function localizeContentSection(section: LearnerContentSection, locale: "en" | "pt-BR") {
  const copy = locale === "pt-BR" && section.certificationId === "aib-c01" ? AIB_LESSONS_PT_BR[section.id] : undefined;
  return copy ? { ...section, ...copy, title: localizedDomainName(section.certificationId, section.domainId, section.title), overview: localizedDomainSummary(section.certificationId, section.domainId, section.overview) } : section;
}
export function localizeContentSections(sections: LearnerContentSection[], locale: "en" | "pt-BR") {
  return sections.map(section => localizeContentSection(section, locale));
}
