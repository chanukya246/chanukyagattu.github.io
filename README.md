## About Me

I design and build **production-grade RESTful APIs and event-driven microservices** that power mission-critical financial platforms at scale. My core craft is Java + Spring Boot — designing clean, contract-first APIs with well-defined domain boundaries, reliable failure modes, and the observability to prove it in production.

My systems don't just handle load — they're built to stay consistent under it. From low-latency portfolio APIs serving real-time advisor workflows to Kafka-backed investment event pipelines sustaining ~200 TPS, I care deeply about how services behave at the seams: idempotency, backpressure, retry contracts, and schema evolution.

Currently at **JP Morgan Chase**, I own the backend API layer for a digital wealth-management platform serving 100K+ clients and advisors. Before that, I led REST API modernization and microservices platform work at Capital One (Auto Loans) and AT&T.

```
10+ Years Experience    |    Fortune 100 Financial Platforms    |    Millions of Transactions/Day
```

---

## Technical Stack

**Core Languages**

![Java](https://img.shields.io/badge/Java-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![SQL](https://img.shields.io/badge/SQL-4479A1?style=flat&logo=postgresql&logoColor=white)
![Groovy](https://img.shields.io/badge/Groovy-4298B8?style=flat&logo=apachegroovy&logoColor=white)
![Shell](https://img.shields.io/badge/Shell-4EAA25?style=flat&logo=gnubash&logoColor=white)

**Frameworks & Architecture**

![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat&logo=spring&logoColor=white)
![Hibernate](https://img.shields.io/badge/Hibernate-59666C?style=flat&logo=hibernate&logoColor=white)
![PySpark](https://img.shields.io/badge/PySpark-E25A1C?style=flat&logo=apachespark&logoColor=white)
![Microservices](https://img.shields.io/badge/Microservices-0078D4?style=flat)

**Messaging & Streaming**

![Apache Kafka](https://img.shields.io/badge/Apache_Kafka-231F20?style=flat&logo=apachekafka&logoColor=white)
![Apache Flink](https://img.shields.io/badge/Apache_Flink-E6526F?style=flat&logo=apacheflink&logoColor=white)
![AWS Glue](https://img.shields.io/badge/AWS_Glue-232F3E?style=flat&logo=amazonaws&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-FF6600?style=flat&logo=rabbitmq&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)

**Cloud & Infrastructure**

![AWS](https://img.shields.io/badge/AWS-232F3E?style=flat&logo=amazonaws&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=flat&logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-7B42BC?style=flat&logo=terraform&logoColor=white)

**Databases**

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-336791?style=flat&logo=postgresql&logoColor=white)
![DynamoDB](https://img.shields.io/badge/DynamoDB-4053D6?style=flat&logo=amazondynamodb&logoColor=white)
![Cassandra](https://img.shields.io/badge/Cassandra-1287B1?style=flat&logo=apachecassandra&logoColor=white)
![Aurora](https://img.shields.io/badge/AWS_Aurora-232F3E?style=flat&logo=amazonaws&logoColor=white)

**Observability & Monitoring**

![Datadog](https://img.shields.io/badge/Datadog-632CA6?style=flat&logo=datadog&logoColor=white)
![Dynatrace](https://img.shields.io/badge/Dynatrace-1496FF?style=flat&logo=dynatrace&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-F46800?style=flat&logo=grafana&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-E6522C?style=flat&logo=prometheus&logoColor=white)
![Splunk](https://img.shields.io/badge/Splunk-000000?style=flat&logo=splunk&logoColor=white)

**CI/CD**

![Jenkins](https://img.shields.io/badge/Jenkins-D24939?style=flat&logo=jenkins&logoColor=white)
![Spinnaker](https://img.shields.io/badge/Spinnaker-139BB4?style=flat&logo=spinnaker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat&logo=githubactions&logoColor=white)

---

## Career Highlights

### JP Morgan Chase — Senior Software Engineer *(Aug 2022 – Present)*

#### 🏦 Digital Wealth Management Trading Platform
**100K+ Clients & Advisors · Java · Spring Boot · Kafka · AWS ECS · Terraform**

I own the backend API platform powering a digital wealth-management product used by over 100K clients and financial advisors daily. The core engineering challenge was building a REST API layer that could serve real-time portfolio reads at sub-200ms latency while staying consistent with an async Kafka event stream handling investment triggers and goal-state transitions simultaneously — without ever compromising on financial data correctness. The system is decomposed into Spring Boot microservices across portfolio, goals, and investment domains, each with strict versioning, RBAC-enforced access control, and independent deployability backed by Terraform-automated infrastructure on AWS ECS.

#### ⚙️ Continuum Platform
**Multi-Tenant Streaming Data Platform · Apache Flink · AWS EKS · Kafka · S3 · AWS Glue**

Architected and delivered Continuum — a multi-tenant streaming data platform processing millions of events daily across thousands of tenant pipelines on AWS EKS. Designed a Groovy-based declarative DSL enabling data engineering teams to define end-to-end pipelines as composable DAGs without writing Flink boilerplate, collapsing pipeline onboarding from weeks to hours. Built the Flink execution engine underneath — each tenant pipeline runs as an isolated Flink job on a dedicated EKS pod with exactly-once processing semantics, checkpoint-triggered Parquet emission to S3, and downstream queryability via AWS Glue Catalog and Athena. Drove cross-cutting concerns including tenant isolation at the S3 prefix and IAM policy layer, Glue API throttle mitigation via batched partition registration, and EKS pod autoscaling tied to per-tenant Kafka consumer lag metrics.

---

### AT&T — Senior Software Engineer *(Aug 2021 – Aug 2022)*

#### ☁️ Cloud Modernization · REST API Platform Rebuild
**Java · Spring Boot · AWS ECS · Kubernetes · Terraform · Datadog**

At AT&T I inherited a monolithic backend that had become a bottleneck — every release touched everything, and scaling one component meant scaling all of them. The challenge was decomposing it into independently deployable Spring Boot microservices with clean REST contracts, while simultaneously migrating the entire platform from on-prem to AWS without disrupting live operations. I led that migration across ECS and Kubernetes, introduced Terraform for infrastructure-as-code, and wired up a full observability stack with Datadog and Grafana — cutting incident detection time significantly and reducing release effort by nearly a third.

---

### Capital One — Senior Software Engineer *(Jan 2020 – Aug 2021)*

#### 🚗 Auto Loans Backend Platform
**High-Volume Financial APIs · Java · Spring Boot · Kafka · PCI Compliance**

At Capital One I worked on the Auto Loans backend — a high-stakes platform where loan origination, servicing, and underwriting APIs need to be not just fast, but provably correct under load and compliant with PCI standards. The hardest problem was building Kafka-backed event pipelines that could process high volumes of payment and underwriting events with strict ordering and delivery guarantees, while the synchronous REST APIs serving partner integrations stayed responsive under peak traffic. I solved the throughput bottleneck using Java Concurrency APIs and multithreading optimizations, and hardened the platform with field-level encryption, tokenization, and RBAC across all API surfaces.

---

### Verizon — Software Engineer *(May 2015 – Jan 2020)*

#### 📡 OPTIX Ordering Suite · FiOS Order Management
**Java · Spring Boot · REST APIs · SOAP Migration · Oracle**

My foundation in large-scale backend engineering was built at Verizon, where I worked on the OPTIX Ordering Suite supporting FiOS order management and high-volume call center operations. The work centered on Spring Boot API development and integration — modernizing legacy SOAP endpoints into RESTful APIs, optimizing query performance, and introducing caching and async processing to bring order processing latency down meaningfully. It's where I developed the discipline of treating API contracts as first-class concerns and learned what it means to maintain backend systems that thousands of operators depend on every day.

---

## Projects

Personal work, built outside of employment.

### 🔀 StreamForge — YAML-defined streaming on Apache Flink
**Apache Flink 1.18+ · Java 17 · Kafka · S3 / Iceberg / Snowflake · Docker**

Write a `source | transform | sink` pipeline in YAML and StreamForge compiles it into a Flink job — resolving connectors, handling schema, guaranteeing exactly-once delivery, and registering the output in the catalog. The point is to remove Flink boilerplate from the path between a data engineer and a running pipeline, without hiding the runtime when something goes wrong. The design work sits in the DSL compiler, the connector SPI, the control plane, checkpoint-driven emission, Glue catalog sync, and the per-tenant isolation model — pluggable connectors mean a new sink is a module, not a fork.

[📖 Documentation](https://chanukyagattu.github.io/stream-forge/) · [🏗 Architecture](https://chanukyagattu.github.io/stream-forge/docs/design/architecture) · [💻 GitHub](https://github.com/chanukyagattu/streamforge)

### 🌊 Flink for Dummies — the runtime, not the API surface
**Apache Flink 2.3 · Docusaurus · TypeScript · MDX · Interactive labs**

Four browser labs that run real Flink logic rather than animations. The KeyBy lab is a faithful port of `MathUtils.murmurHash` and `KeyGroupRangeAssignment`, so the subtask assignments it prints are the ones your job would actually produce — change parallelism and watch precisely which state migrates. The Watermark lab advances one record at a time under Flink's real `maxTs − bound − 1ms` rule, firing windows and dropping late records exactly as the runtime would. The Checkpoint lab walks a barrier through a topology, aligned and unaligned, then crashes the job and restores it. The Backpressure lab computes `busy` / `backPressured` / `idle` the way the Flink UI derives them, so finding the bottleneck is practice, not theory.

Around the labs sit 60 pages structured as a textbook rather than a reference: Levels 0 through 11, from *what is an event?* to one event's complete journey through the runtime. Every page answers the same five questions — what problem this solves, the mental model, what Flink does internally, how it fails, and what changes at scale. The content is built to mount as a second docs instance inside another Docusaurus site, which is how StreamForge embeds it.

[📖 Read the guide](https://chanukyagattu.github.io/flink4dummies/) · [🔬 Watermarks](https://chanukyagattu.github.io/flink4dummies/docs/flink/watermarks/what-is-a-watermark) · [🛠 Production runbook](https://chanukyagattu.github.io/flink4dummies/docs/flink/production/runbook) · [💻 GitHub](https://github.com/chanukyagattu/flink4dummies)

### 🧭 My Odyssey — completion derived, never stored
**Kotlin Multiplatform · Event Sourcing · Compose Multiplatform · iOS · JVM Test Harness**

My Odyssey is a travel completion tracker where every percentage is provably real — a place counts only when the phone's GPS can prove you physically stood in it, verified against a geofence radius before the visit is credited. There's no server anywhere in the system; every visit is an event in an append-only, on-device ledger, and all progress dials are recomputed live from that ledger against a versioned canon of places rather than stored as a cached total, so deleting an event correctly changes every derived number with nothing left to disagree with it. Evidence tiers only ever upgrade, never downgrade — a claim can become GPS-verified, but a verified visit can never quietly become a claim — and even an out-of-geofence visit is preserved as an honest "uncredited" entry rather than silently discarded.

[📐 Idea and wireframes](my-odyssey/) · [💻 GitHub](https://github.com/chanukyagattu/my-odyssey)

### 🤖 AI Atlas — an illustrated encyclopedia of AI
**Docusaurus 3 · TypeScript · Mermaid · KaTeX · Cloudflare Workers AI · GitHub Actions**

Ninety-one pages taking a reader from "what is AI?" to KV-cache economics — each one a diagram, a worked example with real numbers, and runnable code under thirty lines. The entire tree is generated from a single manifest: sidebar, glossary, difficulty badges, prerequisite links and the chatbot's search index are all derived, so adding a page is a one-line edit and nothing can drift out of sync. Every number on the site was produced by executing the code block printed beside it, and a dozen pages were rewritten mid-draft when the real output contradicted the claim — including three demos that proved the opposite of their own point. The design work sits in the generation pipeline, in the Cloudflare Worker behind the assistant — where a deterministic intent gate resolves refusals and navigation *before* any inference, cutting token cost and closing the prompt-injection path in the same component — and in the Systems track, which maps serving, batching, caching and cost engineering onto a backend engineer's existing mental model.

[📖 Read the Atlas](https://chanukyagattu.github.io/ai4dummies/) · [🏗 Systems track](https://chanukyagattu.github.io/ai4dummies/docs/systems/the-ai-stack) · [💻 GitHub](https://github.com/chanukyagattu/ai4dummies)

### 🚇 DSA Patterns Playbook — pattern-first interview prep
**Vanilla JavaScript · HTML/CSS · Java 21 templates verified with javac · localStorage · built with Claude**

A static study hub that organizes coding-interview preparation around 101 reusable patterns instead of individual problems. Each pattern sheet carries the recognition clues, the invariant that makes the algorithm correct, language-agnostic pseudocode, a Java template with the lines that change from problem to problem marked, complexity with the reasoning behind it, the common traps, and LeetCode practice mapped back to the pattern (406 problems in all). Every Java template compiles, and the core methods pass 149 behavioural tests, so the reference holds up under recall pressure. Two planning views sit on top: a 200-problem retention plan that scores each problem on three checks (optimal, within 40 minutes, re-solved 7–14 days later), and a 12-week dual-track runway for DSA and system design. It runs entirely client-side with no server; progress stays in the browser and moves between devices as a copy-and-paste backup.

[▶ Open the playbook](dsa-playbook/) · [💻 Source](https://github.com/chanukyagattu/portfolio/tree/main/dsa-playbook)

---

## Certifications

| Certification | Issuer |
|---|---|
| AWS Certified Solutions Architect – Associate (SAA-C03) | Amazon Web Services |
| AWS Certified Developer – Associate (DVA-C02) | Amazon Web Services |
| AWS Certified Cloud Practitioner | Amazon Web Services |
| HashiCorp Certified: Terraform Associate (004) | HashiCorp |

---

## Education

**Master of Science in Electrical Engineering** — State University of New York, New Paltz *(2013–2015)*
Specialized in distributed computing, algorithms, networking, and database management

**Bachelor of Technology in Electrical Engineering** — Kakatiya University, Warangal, India *(2009–2013)*
Foundation in electrical systems, programming, and applied mathematics, with an emphasis on analytical problem solving and system modelling

---

## Design Principles I Build By

```
Fail fast, recover faster      —    Design for observable failures over silent ones
Data contracts over code        —    Schema-first API and event design prevents integration debt
Infrastructure is code          —    No snowflake environments; Terraform everything
Measure before optimizing       —    Instrument first, tune what the data confirms is slow
```

---

## Contact

*Open to Senior SWE roles in distributed systems, platform engineering, and backend infrastructure.*

| | |
|---|---|
| **Email** | [chanukyasharma@gmail.com](mailto:chanukyasharma@gmail.com) |
| **Phone** | [845-443-6258](tel:+18454436258) |
| **Location** | Dallas, TX, United States |
| **LinkedIn** | [linkedin.com/in/chanukyagattu](https://linkedin.com/in/chanukyagattu) |
| **GitHub** | [github.com/chanukyagattu](https://github.com/chanukyagattu) |
| **LeetCode** | [leetcode.com/u/chanukya_gattu](https://leetcode.com/u/chanukya_gattu/) |
| **Resume** | [CHANUKYA_GATTU_RESUME.pdf](CHANUKYA_GATTU_RESUME.pdf) |

The 💬 button in the corner opens a message form that goes straight to my inbox.

[![Portfolio](https://img.shields.io/badge/View_Portfolio-000000?style=for-the-badge&logo=githubpages&logoColor=white)](https://chanukyagattu.github.io/portfolio/)
