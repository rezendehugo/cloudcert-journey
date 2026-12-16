import type { LearnerContentSection } from "../api.ts";

type AibLessonCopy = Pick<LearnerContentSection, "topics" | "theory" | "comparisons" | "traps" | "recall">;

// Tradução assistida por IA. Rascunho pendente de revisão humana.
export const AIB_LESSONS_PT_BR: Partial<Record<string, AibLessonCopy>> = {
  "aib-c01-domain-1": {
    topics: [
      "IA, aprendizado de máquina, IA generativa e tipos comuns de solução para negócios",
      "Escolha da abordagem de IA mais simples que atenda à necessidade do negócio",
      "Uso de prompts, adaptação de modelos, dados e recursos de IA da AWS na perspectiva da estratégia",
    ],
    theory: [
      {
        id: "aib-c01-1-1",
        title: "Conceitos de IA para o contexto de negócios",
        summary: "Reconheça o que cada família de soluções de IA pode fazer e como ela pode gerar valor para o negócio.",
        paragraphs: [
          "Inteligência artificial (artificial intelligence, AI) é uma categoria ampla de sistemas que executam tarefas como previsão, classificação, percepção, compreensão de linguagem, recomendação e geração de conteúdo. O aprendizado de máquina (machine learning, ML) identifica padrões em exemplos. A IA generativa (generative AI, GenAI) produz conteúdo novo, como textos, imagens e resumos. Essas capacidades têm pontos em comum e servem a finalidades distintas.",
          "Comece pela decisão de negócio ou pelo fluxo de trabalho. O ML tradicional pode servir para uma previsão numérica estável, enquanto a IA generativa pode resumir documentos variados. Para algumas tarefas, basta uma regra determinística. Quem define a estratégia deve delimitar a oportunidade e as restrições e colaborar com as equipes técnicas na implementação.",
        ],
        keyPoints: [
          "Use a tarefa e as restrições do negócio como critérios de escolha.",
          "Os resultados de IA são probabilísticos e precisam de validação adequada.",
          "Quem conduz a estratégia avalia a adequação da solução. As equipes técnicas a constroem e operam.",
        ],
        examFocus: "Identifique a tarefa, o resultado exigido, o risco de erro e se a IA oferece mais valor que um processo mais simples.",
      },
      {
        id: "aib-c01-1-2",
        title: "IA generativa e seu uso nos negócios",
        summary: "Use prompts e adaptação de modelos para atender a necessidades de negócio, considerando os limites de cada abordagem.",
        paragraphs: [
          "Um modelo de base (foundation model) pode atender a várias tarefas de linguagem e conteúdo. Um prompt fornece instruções e contexto para uma solicitação específica. A recuperação de informações (retrieval) pode fornecer dados atualizados da organização, enquanto o ajuste fino (fine-tuning) adapta o comportamento do modelo com exemplos adicionais. Essas abordagens têm requisitos diferentes de custo, manutenção e dados.",
          "A pessoa responsável pelo negócio deve definir uma tarefa mensurável, identificar quais informações o modelo pode usar, estabelecer a tolerância a erros e os requisitos de revisão e comparar as opções mais simples. Avalie se um modelo maior ou mais personalizado oferece retorno que justifique o investimento.",
        ],
        keyPoints: [
          "Prompts orientam a solicitação. A recuperação fornece informações relevantes. O ajuste fino adapta o comportamento.",
          "A escolha do modelo equilibra qualidade, custo, latência, disponibilidade de dados e risco.",
          "A revisão humana pode ser essencial quando os erros têm consequências relevantes.",
        ],
        examFocus: "Selecione a abordagem que atende à necessidade de negócio apresentada com esforço e risco proporcionais.",
      },
      {
        id: "aib-c01-1-3",
        title: "Recursos de IA da AWS na perspectiva da estratégia",
        summary: "Reconheça as principais opções de IA da AWS e as necessidades de negócio que elas atendem.",
        paragraphs: [
          "A prova espera que você reconheça recursos da AWS, como o Amazon Bedrock para aplicações com modelos de base, o Amazon SageMaker AI para aprendizado de máquina personalizado e o Amazon Quick para assistência a atividades de negócio com IA. A escolha depende da capacidade do serviço e de sua adequação ao negócio.",
          "Quem conduz a estratégia deve descrever o resultado desejado, os usuários previstos, os dados envolvidos, o modelo de custos e os requisitos de governança para que a equipe técnica avalie os serviços adequados. Nomes e funcionalidades podem mudar. Consulte a documentação oficial da AWS para confirmar os detalhes.",
        ],
        keyPoints: [
          "O Amazon Bedrock oferece recursos para aplicações de IA generativa.",
          "O Amazon SageMaker AI oferece recursos para fluxos de trabalho de ML personalizado.",
          "O Amazon Quick usa IA para auxiliar atividades de negócio.",
        ],
        examFocus: "Reconheça as categorias de serviços e suas aplicações de negócio. A implementação detalhada está fora do escopo da prova para esse perfil.",
      },
    ],
    comparisons: [
      { label: "ML tradicional (traditional ML)", value: "Identifica padrões e faz previsões para uma tarefa definida, muitas vezes com dados históricos estruturados." },
      { label: "IA generativa (generative AI)", value: "Cria ou transforma conteúdo de forma flexível. As saídas precisam de validação e fundamentação (grounding)." },
      { label: "Automação determinística", value: "Processa dados com base em regras quando a tarefa é estável e exige um comportamento exato." },
    ],
    traps: [
      "Supor que todo problema de negócio exige IA generativa.",
      "Confundir a fluência do modelo com a correção dos fatos.",
      "Escolher um serviço antes de definir o resultado desejado.",
    ],
    recall: [
      "Dê um exemplo de tarefa de negócio mais adequada ao ML tradicional do que à IA generativa.",
      "Explique a diferença entre usar prompts, recuperar informações e aplicar ajuste fino.",
      "Descreva a contribuição de quem define a estratégia de IA antes da implementação do modelo.",
    ],
  },
  "aib-c01-domain-2": {
    topics: [
      "Identificação e priorização de oportunidades de IA conforme os objetivos da organização",
      "Elaboração de um caso de negócio com linha de base, KPIs, custo total e valor esperado",
      "Escolha de um piloto e avaliação das opções de desenvolver, comprar ou buscar uma parceria",
    ],
    theory: [
      {
        id: "aib-c01-2-1",
        title: "Seleção e priorização de oportunidades",
        summary: "Priorize problemas com valor mensurável, dados adequados e riscos que podem ser gerenciados.",
        paragraphs: [
          "Comece pelo problema de negócio e pelo processo atual. Estime quem se beneficia, com que frequência o trabalho ocorre, quanto custam atrasos ou erros e qual resultado pode melhorar. Compare as oportunidades por valor esperado, viabilidade, alinhamento estratégico, prontidão dos dados e risco.",
          "O volume de uma tarefa é apenas um dos critérios. O processo precisa ter um problema relevante que a IA possa resolver, e a organização precisa conseguir validar e usar o resultado com segurança.",
        ],
        keyPoints: [
          "Vincule cada oportunidade a um objetivo de negócio.",
          "Use evidências sobre frequência, impacto, usuários e dificuldades do processo.",
          "Inclua viabilidade e risco nos critérios de priorização.",
        ],
        examFocus: "Prefira um problema relevante e de escopo claro, com um responsável definido e um resultado mensurável.",
      },
      {
        id: "aib-c01-2-2",
        title: "Casos de negócio, ROI e KPIs",
        summary: "Compare os benefícios esperados com todos os custos usando uma linha de base e um plano de medição confiável.",
        paragraphs: [
          "Um caso de negócio (business case) registra o desempenho atual de referência (baseline), a meta, as premissas de adoção, os custos de implementação e operação e um método para atribuir os resultados à iniciativa. Os custos podem incluir uso, integração, preparação de dados, supervisão, gestão da mudança e avaliação contínua. Os benefícios podem incluir tempo economizado, melhoria da qualidade, receita ou perdas evitadas.",
          "Escolha indicadores-chave de desempenho (KPIs) que antecipem ou confirmem os resultados do negócio (leading and lagging KPIs). Meça o valor para o negócio além da acurácia do modelo. Compare os resultados com a linha de base e considere a adoção, o tratamento de exceções e o custo dos erros.",
        ],
        keyPoints: [
          "Estabeleça a linha de base antes do piloto.",
          "Inclua os custos recorrentes e a revisão humana na estimativa de retorno sobre o investimento (ROI).",
          "Meça tanto os resultados de negócio quanto a qualidade técnica.",
        ],
        examFocus: "Escolha um KPI que meça diretamente o resultado de negócio desejado e permita a comparação com a linha de base.",
      },
      {
        id: "aib-c01-2-3",
        title: "Decisões de investimento e custos ao ganhar escala",
        summary: "Compare desenvolver, comprar ou buscar uma parceria. Avance para uma escala maior quando houver evidências que sustentem a expansão.",
        paragraphs: [
          "Ao decidir entre desenvolver, comprar ou buscar uma parceria (build, buy, or partner), compare diferenciação estratégica, tempo para gerar valor, capacidade interna, controle, integração, risco do fornecedor e custo total. Comprar ou firmar uma parceria pode acelerar o acesso a uma capacidade comum. Desenvolver internamente pode se justificar quando o caso de uso oferece diferenciação e a organização consegue manter a solução.",
          "Estime o uso e os custos em cenários realistas de adoção. Preços por consumo, por instância e por licença de usuário geram incentivos diferentes. Use as evidências do piloto para estimar custos e benefícios por unidade (unit economics) e definir em que condições a expansão é viável.",
        ],
        keyPoints: [
          "Compare o custo total e o grau de controle estratégico ao avaliar o investimento.",
          "Escolha um modelo de preços que corresponda ao uso esperado.",
          "Defina os critérios de escala antes de expandir o piloto.",
        ],
        examFocus: "Recomende a opção de investimento que equilibra prazo, valor, capacidade, risco e custos sustentáveis.",
      },
    ],
    comparisons: [
      { label: "KPI do modelo", value: "Mede a qualidade do sistema, como a acurácia ou a relevância dos resultados." },
      { label: "KPI de negócio", value: "Mede resultados como tempo de ciclo, satisfação do cliente, receita ou redução de custos." },
      { label: "Sucesso do piloto", value: "Evidências de que o caso de uso atende aos critérios predefinidos de qualidade, adoção, risco e valor." },
    ],
    traps: [
      "Alegar retorno sobre o investimento sem linha de base ou estimativa de custo total.",
      "Usar a acurácia como única medida de sucesso.",
      "Expandir um piloto antes de confirmar a adoção, os controles e a viabilidade econômica por unidade.",
    ],
    recall: [
      "O que deve constar em um caso de negócio completo para IA?",
      "Como você mediria o resultado de um piloto que resume atendimentos de suporte?",
      "Quais evidências você exigiria antes de expandir o piloto?",
    ],
  },
  "aib-c01-domain-3": {
    topics: [
      "Definição de papéis, políticas e supervisão de governança ao longo do ciclo de vida",
      "Avaliação dos compromissos envolvidos no uso responsável da IA e da responsabilidade humana pelas decisões",
      "Identificação de riscos organizacionais, requisitos regulatórios e responsáveis pela mitigação",
    ],
    theory: [
      {
        id: "aib-c01-3-1",
        title: "Governança e prestação de contas",
        summary: "Defina quem pode tomar decisões e quem exerce a supervisão antes que o uso da IA se espalhe pela organização.",
        paragraphs: [
          "A governança de IA (AI governance) define quem pode aprovar casos de uso, quais informações e ferramentas podem ser usadas, como os sistemas são avaliados e quem atua diante de falhas. A estrutura de governança deve reunir responsáveis pelo negócio, equipes técnicas, especialistas em jurídico, conformidade e segurança e as partes afetadas.",
          "Os controles devem cobrir todo o ciclo de vida, do recebimento de propostas de uso à classificação de riscos, aprovação, avaliação, implantação, monitoramento, resposta a incidentes e desativação. As políticas precisam indicar responsáveis e canais de encaminhamento que as equipes consigam usar na prática.",
        ],
        keyPoints: [
          "Identifique quem responde pelos resultados e quem tem autoridade para decidir.",
          "Aplique a governança em todo o ciclo de vida.",
          "Encaminhe casos de alto impacto ou de resultado incerto aos responsáveis pela revisão.",
        ],
        examFocus: "Escolha um controle organizacional com responsável definido, processo que possa ser repetido e revisão adequada.",
      },
      {
        id: "aib-c01-3-2",
        title: "IA responsável e supervisão humana",
        summary: "Equilibre a utilidade da automação com equidade, transparência, confiabilidade e responsabilidade humana pelas decisões.",
        paragraphs: [
          "As decisões de IA responsável (responsible AI) consideram equidade (fairness), privacidade, transparência, explicabilidade (explainability), segurança, robustez e as consequências dos erros. O controle deve ser proporcional ao impacto. Para elaborar rascunhos de baixo risco, a revisão por amostragem e as orientações aos usuários podem ser suficientes. Decisões que afetam direitos ou acesso podem exigir revisão mais rigorosa e autoridade humana para decidir.",
          "A supervisão humana (human oversight) precisa ser efetiva. Quem revisa precisa de autoridade, contexto, tempo e meios para contestar ou reverter um resultado. Uma aprovação formal só reduz o risco se a pessoa puder avaliar a recomendação.",
        ],
        keyPoints: [
          "Ajuste a supervisão ao impacto e à incerteza.",
          "Dê a quem revisa o contexto e a autoridade necessários para intervir.",
          "Avalie os resultados para os grupos relevantes e em condições reais de uso.",
        ],
        examFocus: "Selecione um controle proporcional que mantenha decisões de alto impacto sob responsabilidade humana.",
      },
      {
        id: "aib-c01-3-3",
        title: "Risco, conformidade e mitigação",
        summary: "Identifique riscos de dados, modelos, fornecedores, operação e regulação e atribua as medidas de mitigação.",
        paragraphs: [
          "A avaliação de riscos deve considerar a exposição de dados sensíveis, resultados incorretos ou enviesados, propriedade intelectual, segurança, dependência de fornecedores, explicabilidade, uso indevido e falhas operacionais. As regras aplicáveis dependem do setor, da jurisdição, dos dados e da finalidade de uso. Envolva profissionais qualificados de jurídico e conformidade para identificar as obrigações de cada caso.",
          "As medidas de mitigação podem incluir limitar dados, acesso ou uso, escolher uma tarefa de menor risco, exigir revisão humana, testar casos representativos, documentar decisões e monitorar incidentes ou desvios (drift). A aceitação do risco deve ser explícita e atribuída ao nível de responsabilidade adequado.",
        ],
        keyPoints: [
          "Avalie o contexto e o impacto antes de selecionar os controles.",
          "Defina quem é responsável por decidir sobre os riscos e por executar as medidas de mitigação.",
          "Monitore após o lançamento e atualize os controles quando o uso mudar.",
        ],
        examFocus: "Vincule cada risco relevante a um responsável e a um controle que possa ser aplicado.",
      },
    ],
    comparisons: [
      { label: "Política", value: "Estabelece expectativas e limites para o uso da IA." },
      { label: "Governança", value: "Define responsáveis, atribuições de decisão, supervisão e revisão ao longo do ciclo de vida." },
      { label: "Supervisão humana", value: "Permite à pessoa responsável avaliar o resultado, intervir ou substituir a decisão quando necessário." },
    ],
    traps: [
      "Tratar uma aprovação pontual como governança de todo o ciclo de vida.",
      "Considerar a presença de uma pessoa um controle suficiente quando ela precisa de autoridade e contexto para agir.",
      "Supor que as mesmas obrigações regulatórias se aplicam a todos os casos de uso.",
    ],
    recall: [
      "Quem deve participar da governança de IA na organização?",
      "O que torna a revisão humana efetiva?",
      "Como associar um risco de IA à sua medida de mitigação e a um responsável?",
    ],
  },
  "aib-c01-domain-4": {
    topics: [
      "Avaliação da prontidão em estratégia, pessoas, processos, dados, tecnologia e governança",
      "Liderança da gestão da mudança e desenvolvimento de competências para trabalhar com IA",
      "Expansão gradual de pilotos bem-sucedidos, com responsáveis pela operação e canais de feedback",
    ],
    theory: [
      {
        id: "aib-c01-4-1",
        title: "Prontidão e maturidade",
        summary: "Avalie as condições necessárias para usar IA de forma confiável antes de se comprometer com a expansão.",
        paragraphs: [
          "A prontidão organizacional (organizational readiness) inclui patrocínio da liderança, um responsável pelo negócio, profissionais capacitados, dados utilizáveis, processos claros, suporte técnico, governança e capacidade de medir resultados. Uma lacuna em qualquer uma dessas áreas pode comprometer um piloto tecnicamente sólido.",
          "Use a avaliação para identificar lacunas de capacidade e definir a ordem dos investimentos. O AWS Cloud Adoption Framework (AWS CAF) pode ajudar a estruturar discussões sobre mudanças organizacionais e capacidades. Use-o como referência de planejamento e faça uma avaliação de prontidão e um plano de implantação próprios para o caso.",
        ],
        keyPoints: [
          "Avalie pessoas, processos, dados, tecnologia e governança em conjunto.",
          "Defina quem responde pelo negócio e quem responde pela operação.",
          "Resolva as lacunas de prontidão antes de implantar em larga escala.",
        ],
        examFocus: "Identifique qual capacidade da organização limita o avanço e aja sobre ela antes de investir em tecnologia.",
      },
      {
        id: "aib-c01-4-2",
        title: "Liderança e mudança no trabalho das equipes",
        summary: "Prepare as equipes para novos fluxos de trabalho com comunicação, treinamento e feedback.",
        paragraphs: [
          "A adoção de IA altera tarefas e processos de decisão. A liderança deve explicar o objetivo, identificar os grupos afetados, envolver as equipes desde o início, esclarecer mudanças no trabalho e nas responsabilidades e oferecer treinamento conforme cada função. Escute as preocupações sobre qualidade, privacidade, impacto sobre os empregos e carga de trabalho.",
          "Acompanhe se as pessoas conseguem usar a ferramenta com segurança e se o processo melhora com a adoção. Ofereça canais de feedback e ajuste o treinamento e o fluxo de trabalho com base no uso observado.",
        ],
        keyPoints: [
          "Envolva as pessoas afetadas no desenho do fluxo de trabalho.",
          "Treine as equipes para usar a solução de forma eficaz e encaminhar problemas com segurança.",
          "Meça a adoção e os resultados do trabalho. A contagem de licenças distribuídas mede a disponibilidade da ferramenta.",
        ],
        examFocus: "Escolha ações de gestão da mudança (change management) que desenvolvam confiança, capacidade e adoção duradoura.",
      },
      {
        id: "aib-c01-4-3",
        title: "Do piloto ao uso em toda a organização",
        summary: "Amplie o uso em etapas depois de validar os resultados, a operação e os controles de risco.",
        paragraphs: [
          "Um piloto precisa de um caso de uso delimitado, usuários e dados representativos, um responsável, métricas de sucesso e um prazo para avaliação. Avalie os resultados desejados junto com os padrões de erro, o comportamento dos usuários, os custos e os incidentes.",
          "Antes de expandir, confirme que há condições de operar, oferecer suporte, monitorar, governar e financiar o serviço em várias equipes. Implante em etapas, mantenha a possibilidade de reverter a implementação (rollback) e use o feedback para aprimorar o processo. Uma demonstração bem-sucedida é apenas parte das evidências de prontidão.",
        ],
        keyPoints: [
          "Defina critérios de sucesso e de interrupção antes de iniciar o piloto.",
          "Valide a operação e a governança, além do valor para o negócio.",
          "Aumente a escala em etapas e monitore os resultados em condições reais.",
        ],
        examFocus: "Avance quando as evidências e o modelo operacional sustentarem a próxima etapa.",
      },
    ],
    comparisons: [
      { label: "Projeto-piloto", value: "Testa uma hipótese de escopo definido em condições controladas." },
      { label: "Prontidão para produção (production readiness)", value: "Inclui responsáveis, suporte, controles de risco, financiamento, adoção e monitoramento." },
      { label: "Escala organizacional (enterprise scale)", value: "Estende fluxos de trabalho já validados com práticas de governança reutilizáveis e medição contínua." },
    ],
    traps: [
      "Confundir o sucesso de uma demonstração com prontidão operacional.",
      "Reduzir o treinamento dos usuários a um único comunicado.",
      "Ampliar o uso antes de confirmar a adequação dos dados, a capacidade de suporte e as responsabilidades.",
    ],
    recall: [
      "Quais dimensões devem fazer parte de uma avaliação de prontidão para IA?",
      "Quais condições devem ser atendidas antes de expandir um piloto?",
      "Como a liderança pode medir a adoção pelas equipes?",
    ],
  },
};
