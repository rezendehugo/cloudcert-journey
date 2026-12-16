import { certificationById } from "../shared/constants.ts";
import type { ContentSection } from "../shared/types.ts";

const certification = certificationById("aib-c01");
const guide = certification.officialGuide;

const content: Array<Pick<ContentSection, "topics" | "theory" | "comparisons" | "traps" | "recall">> = [
  {
    topics: [
      "AI, machine learning, generative AI, and common business solution types",
      "Match a business need to the least complex suitable AI approach",
      "Prompting, model adaptation, data, and AWS AI capabilities at a strategic level",
    ],
    theory: [
      {
        id: "aib-c01-1-1", title: "AI concepts in business language", objective: "1.1",
        summary: "Recognize what AI solution families can do and where their business value may come from.",
        paragraphs: [
          "Artificial intelligence is a broad category of systems that perform tasks such as prediction, classification, perception, language understanding, recommendation, and content generation. Machine learning finds patterns in examples; generative AI creates new outputs such as text, images, or summaries. These capabilities overlap, but they are not interchangeable.",
          "Start with the business decision or workflow. A stable numeric forecast may suit traditional machine learning; summarizing varied documents may suit generative AI; a deterministic rule may need no AI at all. The strategist should frame the opportunity and constraints, then work with technical teams on implementation.",
        ],
        keyPoints: ["Choose by task and business constraint, not by trend.", "AI output is probabilistic and needs suitable validation.", "A strategist evaluates fit; technical teams build and operate the solution."],
        examFocus: "Identify the task, required output, risk of error, and whether AI adds value over a simpler process.",
      },
      {
        id: "aib-c01-1-2", title: "Generative AI and business use", objective: "1.2",
        summary: "Use prompts and model adaptation as business tools while accounting for their limits.",
        paragraphs: [
          "A foundation model can support many language and content tasks. A prompt gives instructions and context for a particular request. Retrieval can supply current organizational information, while fine-tuning changes model behavior using additional examples. These approaches have different cost, maintenance, and data requirements.",
          "A business owner should define a measurable task, identify information the model may use, set acceptable error and review requirements, and compare the simplest options. A larger or more customized model is not automatically a better investment.",
        ],
        keyPoints: ["Prompts guide requests; retrieval provides relevant knowledge; fine-tuning adapts behavior.", "Model choice balances quality, cost, latency, data, and risk.", "Human review may be essential when mistakes have material consequences."],
        examFocus: "Select the approach that addresses the stated business need with proportionate effort and risk.",
      },
      {
        id: "aib-c01-1-3", title: "AWS AI capabilities at a strategic level", objective: "1.3",
        summary: "Recognize broad AWS AI choices without needing to configure or deploy them.",
        paragraphs: [
          "The exam expects awareness of AWS capabilities such as Amazon Bedrock for foundation-model applications, Amazon SageMaker AI for custom machine learning, and Amazon Quick for AI-powered business assistance. The decision is about the capability and business fit, not service configuration.",
          "A strategist should describe the business outcome, expected users, data involved, cost model, and governance needs so a technical team can evaluate suitable services. Service names and features can change, so verify current details in official AWS documentation before relying on them.",
        ],
        keyPoints: ["Amazon Bedrock supports generative AI applications.", "Amazon SageMaker AI supports custom ML workflows.", "Amazon Quick provides AI-powered business assistance."],
        examFocus: "Recognize service categories and business applications; detailed implementation is outside the candidate role.",
      },
    ],
    comparisons: [
      { label: "Traditional ML", value: "Patterns and predictions for a defined task, often using structured historical data." },
      { label: "Generative AI", value: "Flexible creation or transformation of content, with output validation and grounding needs." },
      { label: "Deterministic automation", value: "Rules-based processing when the task is stable and exact behavior is required." },
    ],
    traps: ["Assuming every business problem needs generative AI.", "Confusing model fluency with factual correctness.", "Choosing a service before defining the desired outcome."],
    recall: ["Name a business task better suited to traditional ML than GenAI.", "Explain the difference between prompting, retrieval, and fine-tuning.", "Describe what an AI strategist contributes without implementing the model."],
  },
  {
    topics: [
      "Identify and prioritize AI opportunities against organizational objectives",
      "Build a business case using baselines, KPIs, total cost, and expected value",
      "Choose a pilot and evaluate build, buy, or partner options",
    ],
    theory: [
      {
        id: "aib-c01-2-1", title: "Opportunity selection and prioritization", objective: "2.1",
        summary: "Prioritize problems with measurable value, feasible data, and manageable risk.",
        paragraphs: [
          "Begin with a business problem and its current process, not a technology demonstration. Estimate who benefits, how often the workflow occurs, what delays or errors cost, and what outcome would improve. Compare candidate opportunities by expected value, feasibility, strategic alignment, data readiness, and risk.",
          "A high-volume task is not automatically a strong AI opportunity. The process must have a meaningful problem that an AI capability can address, and the organization must be able to validate and safely use the result.",
        ],
        keyPoints: ["Tie each opportunity to a business objective.", "Use evidence about frequency, impact, users, and process friction.", "Include feasibility and risk in prioritization."],
        examFocus: "Prefer a scoped, valuable problem with a clear owner and measurable outcome.",
      },
      {
        id: "aib-c01-2-2", title: "Business cases, ROI, and KPIs", objective: "2.2",
        summary: "Compare expected benefits with full costs using a baseline and a credible measurement plan.",
        paragraphs: [
          "A useful business case records the current baseline, target outcome, adoption assumptions, implementation and operating costs, and a method for attributing results. Costs may include usage, integration, data preparation, oversight, change management, and ongoing evaluation. Benefits may include time saved, quality improvements, revenue, or avoided losses.",
          "Choose leading and lagging KPIs that reflect the business objective. Model accuracy alone does not prove value. Compare results with the baseline and account for adoption, exception handling, and the cost of errors.",
        ],
        keyPoints: ["Establish a baseline before the pilot.", "Include ongoing costs and human review in ROI estimates.", "Measure business results as well as technical quality."],
        examFocus: "Select a KPI that directly measures the intended business outcome and can be compared with a baseline.",
      },
      {
        id: "aib-c01-2-3", title: "Investment choices and scaling economics", objective: "2.3",
        summary: "Compare build, buy, and partner options, then expand only when results justify it.",
        paragraphs: [
          "A build-buy-partner decision compares strategic differentiation, time to value, internal capability, control, integration, vendor risk, and total cost. Buying or partnering may accelerate a common capability; building may be justified when the use case is differentiating and the organization can sustain it.",
          "Forecast usage and cost under realistic adoption scenarios. Consumption-based, instance-based, and seat-based pricing create different incentives. Pilot results should inform unit economics and the conditions required to scale, rather than being extrapolated without evidence.",
        ],
        keyPoints: ["Compare total cost and strategic control, not just initial price.", "Choose a pricing model that matches expected usage.", "Set scale criteria before expanding a pilot."],
        examFocus: "Recommend the investment path that balances time, value, capability, risk, and sustainable cost.",
      },
    ],
    comparisons: [
      { label: "Model KPI", value: "Measures system quality, such as accuracy or relevance." },
      { label: "Business KPI", value: "Measures a result such as cycle time, customer satisfaction, revenue, or cost avoided." },
      { label: "Pilot success", value: "Evidence that the use case meets predefined quality, adoption, risk, and value thresholds." },
    ],
    traps: ["Claiming ROI without a baseline or full cost estimate.", "Using accuracy as the only measure of success.", "Scaling a pilot before confirming adoption, controls, and unit economics."],
    recall: ["What belongs in a full AI business case?", "How would you measure a support-summary pilot?", "What evidence should be required before scaling?"],
  },
  {
    topics: [
      "Establish governance roles, policies, and lifecycle oversight",
      "Evaluate responsible AI tradeoffs and human accountability",
      "Identify enterprise risks, regulatory needs, and mitigation owners",
    ],
    theory: [
      {
        id: "aib-c01-3-1", title: "Governance and accountability", objective: "3.1",
        summary: "Assign decision rights and oversight before AI use becomes widespread.",
        paragraphs: [
          "AI governance defines who may approve use cases, what information and tools may be used, how systems are evaluated, and who responds when outcomes fail. A governance structure should connect business owners, technical teams, legal and compliance experts, security, and affected stakeholders.",
          "Controls should cover the lifecycle: intake, risk classification, approval, evaluation, deployment, monitoring, incident response, and retirement. Policies need named owners and practical escalation paths rather than relying on a document that employees cannot apply.",
        ],
        keyPoints: ["Set accountable owners and clear decision rights.", "Apply governance throughout the lifecycle.", "Escalate high-impact or uncertain uses to appropriate reviewers."],
        examFocus: "Choose an organizational control with ownership, repeatability, and appropriate review.",
      },
      {
        id: "aib-c01-3-2", title: "Responsible AI and human oversight", objective: "3.2",
        summary: "Balance useful automation with fairness, transparency, reliability, and human accountability.",
        paragraphs: [
          "Responsible AI decisions consider fairness, privacy, transparency, explainability, safety, robustness, and the consequences of errors. A control should fit the impact: low-risk drafting may need sampling and user guidance, while decisions affecting rights or access may require stronger review and human authority.",
          "Human oversight must be meaningful. Reviewers need authority, context, time, and a way to challenge or reverse the output. A human approval click does not reduce risk if the person cannot assess the recommendation.",
        ],
        keyPoints: ["Match oversight to impact and uncertainty.", "Give reviewers enough context and authority to intervene.", "Evaluate outcomes across relevant groups and real use conditions."],
        examFocus: "Select a proportionate control that preserves accountable human judgment for consequential decisions.",
      },
      {
        id: "aib-c01-3-3", title: "Risk, compliance, and mitigation", objective: "3.3",
        summary: "Identify data, model, vendor, operational, and regulatory risks and assign mitigations.",
        paragraphs: [
          "Risk assessment should consider sensitive data exposure, inaccurate or biased outputs, intellectual property, security, vendor dependence, explainability, misuse, and operational failure. The applicable rules depend on the industry, jurisdiction, data, and intended use; involve qualified legal and compliance owners rather than assuming one policy covers every case.",
          "Mitigation can include limiting data, access, or use; choosing a lower-risk task; requiring human review; testing representative cases; documenting decisions; and monitoring for incidents or drift. Risk acceptance should be explicit and owned at the right level.",
        ],
        keyPoints: ["Assess context and impact before selecting controls.", "Name owners for risk decisions and mitigations.", "Monitor after launch and update controls when use changes."],
        examFocus: "Connect each material risk to a responsible owner and an actionable control.",
      },
    ],
    comparisons: [
      { label: "Policy", value: "States expectations and boundaries for AI use." },
      { label: "Governance", value: "Assigns ownership, decisions, oversight, and review across the lifecycle." },
      { label: "Human oversight", value: "Enables an accountable person to evaluate, intervene, or override when appropriate." },
    ],
    traps: ["Treating a one-time approval as lifecycle governance.", "Assuming a human is an effective control without authority or context.", "Assuming the same regulatory obligations apply to every use case."],
    recall: ["Who should participate in enterprise AI governance?", "What makes human review meaningful?", "How should an AI risk be connected to mitigation and ownership?"],
  },
  {
    topics: [
      "Assess readiness across strategy, people, process, data, technology, and governance",
      "Lead change management and build AI-ready workforce capability",
      "Scale successful pilots iteratively with operating ownership and feedback",
    ],
    theory: [
      {
        id: "aib-c01-4-1", title: "Readiness and maturity", objective: "4.1",
        summary: "Assess the foundations needed to use AI reliably before committing to scale.",
        paragraphs: [
          "Readiness includes executive sponsorship, business ownership, workforce skills, usable data, process clarity, technical support, governance, and the ability to measure outcomes. A gap in any one area can undermine a technically sound pilot.",
          "Use an assessment to identify capability gaps and sequence investments. The AWS Cloud Adoption Framework can help structure organizational change and capability discussions; it is a planning framework, not a substitute for a specific readiness assessment or a deployment plan.",
        ],
        keyPoints: ["Assess people, process, data, technology, and governance together.", "Name the business owner and operational owner.", "Close readiness gaps before broad rollout."],
        examFocus: "Address the limiting organizational capability rather than buying technology first.",
      },
      {
        id: "aib-c01-4-2", title: "Leadership and workforce change", objective: "4.2",
        summary: "Prepare people for changed workflows through communication, training, and feedback.",
        paragraphs: [
          "AI adoption changes tasks and decision paths. Leaders should explain the purpose, identify affected groups, involve employees early, clarify how work and accountability will change, and provide role-specific training. Listen for concerns about quality, privacy, job impact, and workload.",
          "Adoption is not just access to a tool. Track whether people can use it safely and whether the process improves. Provide feedback channels and adjust training and workflow based on observed use.",
        ],
        keyPoints: ["Involve affected people in workflow design.", "Train for both effective use and safe escalation.", "Measure adoption and work outcomes, not licenses distributed."],
        examFocus: "Choose change actions that build trust, capability, and sustained adoption.",
      },
      {
        id: "aib-c01-4-3", title: "From pilot to enterprise scale", objective: "4.3",
        summary: "Expand iteratively after validating outcomes, operations, and risk controls.",
        paragraphs: [
          "A pilot should have a bounded use case, representative users and data, an accountable owner, success measures, and a time-limited review. Evaluate intended outcomes alongside error patterns, user behavior, cost, and incidents.",
          "Before scaling, confirm the service can be operated, supported, monitored, governed, and funded across teams. Roll out in stages, retain a rollback path, and use feedback to refine the process. A successful demonstration is not proof of enterprise readiness.",
        ],
        keyPoints: ["Set success and stop criteria before the pilot.", "Validate operations and governance as well as business value.", "Scale in stages and monitor real-world outcomes."],
        examFocus: "Advance only when the evidence and operating model support the next stage.",
      },
    ],
    comparisons: [
      { label: "Pilot", value: "Tests a bounded hypothesis under controlled conditions." },
      { label: "Production readiness", value: "Includes ownership, support, risk controls, funding, adoption, and monitoring." },
      { label: "Enterprise scale", value: "Extends proven workflows with reusable governance and ongoing measurement." },
    ],
    traps: ["Equating a successful demo with operational readiness.", "Treating user training as a one-time announcement.", "Expanding use before confirming data, support, and accountability."],
    recall: ["What dimensions belong in an AI readiness review?", "What should be true before a pilot scales?", "How can leaders measure workforce adoption?"],
  },
];

export const AIB_CONTENT: ContentSection[] = certification.domains.map((domain, index) => ({
  id: `aib-c01-domain-${domain.id}`,
  certificationId: "aib-c01",
  domainId: domain.id,
  title: domain.title,
  overview: domain.summary,
  ...content[index]!,
  verifiedAt: certification.verifiedAt,
  sources: [guide],
}));
