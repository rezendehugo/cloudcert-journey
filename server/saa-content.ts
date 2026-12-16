import type { ContentSection } from "../shared/types.ts";

const guide = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html";
const framework = "https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html";

const lessons = [
  {
    title: "Design Secure Architectures",
    topics: ["Identity and access control", "Secure applications and workloads", "Data protection in transit and at rest"],
    summary: "Choose layered controls that protect identities, workloads, and data.",
    paragraphs: [
      "Start with the AWS shared responsibility model: AWS protects the underlying cloud infrastructure, while customers configure identities, data protection, operating systems, and other controls appropriate to the services they use. Apply least privilege, use roles and temporary credentials, and require strong authentication for sensitive actions.",
      "Protect network paths with appropriate security groups and subnet boundaries. Encrypt sensitive data in transit and at rest, manage keys according to access and audit requirements, and use logging and detection to investigate changes. Select controls for the stated threat and operational constraints rather than assuming a single service provides complete security."
    ],
    keyPoints: ["Separate customer responsibilities from AWS responsibilities.", "Prefer temporary credentials and least privilege.", "Layer identity, network, encryption, and monitoring controls."],
    trap: "Treating encryption or a private subnet as a substitute for access control.",
    recall: "How would you grant cross-account access without long-term credentials?",
  },
  {
    title: "Design Resilient Architectures",
    topics: ["High availability and failure isolation", "Decoupling and recovery", "Backup and disaster recovery objectives"],
    summary: "Design for component failures and meet explicit recovery objectives.",
    paragraphs: [
      "Distribute critical components across Availability Zones when the workload requires high availability. Use health checks and load balancing to route around failed resources, and decouple components with queues or events so that one temporary failure does not immediately stop the entire workflow.",
      "Recovery point objective describes the acceptable data-loss window, while recovery time objective describes how quickly service must be restored. Backups, pilot light, warm standby, and active-active designs have different costs and recovery characteristics; choose the least costly design that satisfies the stated objectives and test recovery regularly."
    ],
    keyPoints: ["Design for failures across independent fault domains.", "Decouple components and make retries safe.", "Choose and test recovery against RPO and RTO."],
    trap: "Confusing a backup with an automatically available multi-zone deployment.",
    recall: "Which recovery approach meets a short RTO and an explicit RPO?",
  },
  {
    title: "Design High-Performing Architectures",
    topics: ["Compute and scaling", "Storage and database selection", "Networking and caching"],
    summary: "Match workload access patterns and performance constraints to suitable services.",
    paragraphs: [
      "Select compute based on workload behavior, operational ownership, latency, and scaling needs. Autoscaling can adjust capacity as demand changes, while serverless options can reduce server management for suitable event-driven workloads. Measure actual bottlenecks instead of choosing capacity by assumption.",
      "Choose storage and databases according to access pattern, throughput, latency, and consistency requirements. For example, object storage supports durable object access, block storage attaches to compute, and relational and key-value databases address different data models. Caching and content delivery can reduce repeated reads and improve latency when their consistency tradeoffs are acceptable."
    ],
    keyPoints: ["Measure throughput, latency, and scaling requirements.", "Match database and storage choices to access patterns.", "Use caching where its freshness tradeoff is acceptable."],
    trap: "Choosing a familiar database without considering access pattern or scaling limits.",
    recall: "What information determines whether a cache or database redesign is appropriate?",
  },
  {
    title: "Design Cost-Optimized Architectures",
    topics: ["Compute purchasing and sizing", "Storage lifecycle and data transfer", "Cost visibility and tradeoffs"],
    summary: "Meet requirements with a sustainable cost model and measurable usage.",
    paragraphs: [
      "Right-size resources using observed utilization and scale capacity with demand. Compare on-demand pricing, commitment-based discounts, and interruptible capacity according to how predictable and fault-tolerant the workload is. A low unit price is not useful if interruptions violate the workload's requirements.",
      "Review storage access frequency and retention requirements before selecting storage classes and lifecycle transitions. Account for retrieval, requests, and data transfer as well as storage price. Use cost allocation and budgets to observe spending, and compare the whole architecture rather than optimizing one component in isolation."
    ],
    keyPoints: ["Right-size based on observed demand.", "Match purchasing models to predictability and interruption tolerance.", "Include retrieval and data-transfer costs in comparisons."],
    trap: "Choosing the cheapest storage class while ignoring retrieval fees and latency.",
    recall: "How would workload predictability change a compute purchasing decision?",
  },
];

export const SAA_CONTENT: ContentSection[] = lessons.map((lesson, index) => ({
  id: `saa-c03-domain-${index + 1}`,
  certificationId: "saa-c03",
  domainId: index + 1 as 1 | 2 | 3 | 4,
  title: lesson.title,
  overview: lesson.summary,
  topics: lesson.topics,
  theory: [{ id: `saa-c03-${index + 1}-1`, title: lesson.title, objective: `${index + 1}.1`, summary: lesson.summary, paragraphs: lesson.paragraphs, keyPoints: lesson.keyPoints, examFocus: lesson.recall }],
  comparisons: [],
  traps: [lesson.trap],
  recall: [lesson.recall],
  sources: [guide, framework],
  verifiedAt: "2026-12-15",
}));
