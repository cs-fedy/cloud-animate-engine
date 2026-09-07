import {
  addAnimationStep,
  addAnnotation,
  addCloudService,
  addGroup,
  createArchitectureDocument,
  linkCloudServices,
  type ArchitectureDocument
} from "../domain/architecture";
import { cloudServices } from "./cloudServices";

export type ArchitectureTemplate = {
  id: string;
  name: string;
  description: string;
  createDocument: () => ArchitectureDocument;
};

const service = (serviceId: string) => {
  const template = cloudServices.find((item) => item.serviceId === serviceId);

  if (!template) {
    throw new Error(`Missing service template: ${serviceId}`);
  }

  return template;
};

const createServerlessApi = () => {
  let document = createArchitectureDocument("Serverless API");

  document = addGroup(document, {
    title: "AWS serverless boundary",
    position: { x: 90, y: 90 },
    size: { width: 880, height: 320 },
    accent: "#ff9900"
  });
  document = addCloudService(document, {
    ...service("aws-api-gateway"),
    position: { x: 160, y: 190 }
  });
  document = addCloudService(document, {
    ...service("aws-waf"),
    position: { x: 160, y: 80 }
  });
  document = addCloudService(document, {
    ...service("aws-lambda"),
    position: { x: 430, y: 190 }
  });
  document = addCloudService(document, {
    ...service("aws-dynamodb"),
    position: { x: 700, y: 190 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "Invoke",
    style: "secure"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "Read/write"
  });
  document = addAnnotation(document, {
    text: "Serverless API using AWS Gateway, Lambda, and DynamoDB for auto-scaling and zero-administration.",
    position: { x: 160, y: 310 }
  });

  return addAnimationStep(document, {
    title: "Request lifecycle",
    actions: [
      { type: "highlight", targetId: document.nodes[0].id, durationMs: 600 },
      { type: "show-edge", targetId: document.edges[0].id, durationMs: 600 }
    ]
  });
};

const createEventDrivenPipeline = () => {
  let document = createArchitectureDocument("Event-driven pipeline");

  document = addGroup(document, {
    title: "Event processing",
    position: { x: 90, y: 90 },
    size: { width: 1040, height: 360 },
    accent: "#7c3aed"
  });
  document = addCloudService(document, {
    ...service("aws-eventbridge"),
    position: { x: 160, y: 210 }
  });
  document = addCloudService(document, {
    ...service("aws-step-functions"),
    position: { x: 430, y: 210 }
  });
  document = addCloudService(document, {
    ...service("aws-lambda"),
    position: { x: 700, y: 210 }
  });
  document = addCloudService(document, {
    ...service("aws-s3"),
    position: { x: 970, y: 210 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "Rule match"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "Task"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[2].id,
    targetId: document.nodes[3].id,
    label: "Store output"
  });
  document = addAnnotation(document, {
    text: "Event-driven workflow capturing events via EventBridge, orchestrated by Step Functions, processed by Lambda, and stored in S3.",
    position: { x: 160, y: 330 }
  });

  return document;
};

const createKubernetesApp = () => {
  let document = createArchitectureDocument("Managed Kubernetes app");

  document = addGroup(document, {
    title: "Azure landing zone",
    position: { x: 90, y: 90 },
    size: { width: 900, height: 360 },
    accent: "#0078d4"
  });
  document = addCloudService(document, {
    ...service("azure-virtual-network"),
    position: { x: 150, y: 210 }
  });
  document = addCloudService(document, {
    ...service("azure-aks"),
    position: { x: 420, y: 210 }
  });
  document = addCloudService(document, {
    ...service("azure-firewall"),
    position: { x: 280, y: 150 }
  });
  document = addCloudService(document, {
    ...service("azure-cosmos-db"),
    position: { x: 690, y: 210 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "Private ingress",
    style: "secure"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "Data API"
  });
  document = addAnnotation(document, {
    text: "Managed Kubernetes environment on Azure with secure virtual network ingress and globally distributed Cosmos DB.",
    position: { x: 150, y: 330 }
  });

  return document;
};

const createGcpDataPipeline = () => {
  let document = createArchitectureDocument("Data Analytics Pipeline");

  document = addGroup(document, {
    title: "GCP Data Platform",
    position: { x: 90, y: 90 },
    size: { width: 1040, height: 360 },
    accent: "#34a853"
  });
  document = addCloudService(document, {
    ...service("gcp-pubsub"),
    position: { x: 160, y: 210 }
  });
  document = addCloudService(document, {
    ...service("gcp-cloud-armor"),
    position: { x: 160, y: 100 }
  });
  document = addCloudService(document, {
    ...service("gcp-cloud-storage"),
    position: { x: 430, y: 210 }
  });
  document = addCloudService(document, {
    ...service("gcp-bigquery"),
    position: { x: 700, y: 210 }
  });
  document = addCloudService(document, {
    ...service("gcp-vertex-ai"),
    position: { x: 970, y: 210 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "Raw events"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "Batch load",
    style: "secure"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[2].id,
    targetId: document.nodes[3].id,
    label: "Model training"
  });
  document = addAnnotation(document, {
    text: "Real-time data ingestion with Pub/Sub, raw storage in GCS, analytics in BigQuery, and ML training via Vertex AI.",
    position: { x: 160, y: 330 }
  });

  return document;
};

const createAzureWebApp = () => {
  let document = createArchitectureDocument("Secure Web App");

  document = addGroup(document, {
    title: "Azure App Landing Zone",
    position: { x: 90, y: 90 },
    size: { width: 1040, height: 360 },
    accent: "#0078d4"
  });
  document = addCloudService(document, {
    ...service("azure-application-gateway"),
    position: { x: 160, y: 210 }
  });
  document = addCloudService(document, {
    ...service("azure-app-service"),
    position: { x: 430, y: 210 }
  });
  document = addCloudService(document, {
    ...service("azure-sql-database"),
    position: { x: 700, y: 150 }
  });
  document = addCloudService(document, {
    ...service("azure-key-vault"),
    position: { x: 700, y: 270 }
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[0].id,
    targetId: document.nodes[1].id,
    label: "HTTPS Traffic",
    style: "secure"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[2].id,
    label: "SQL queries"
  });
  document = linkCloudServices(document, {
    sourceId: document.nodes[1].id,
    targetId: document.nodes[3].id,
    label: "Fetch secrets"
  });
  document = addAnnotation(document, {
    text: "Scalable web application using App Service, secured by App Gateway, with SQL Database and Key Vault for secrets.",
    position: { x: 160, y: 330 }
  });

  return document;
};


const createAwsEcommerceHa = () => {
  let document = createArchitectureDocument("AWS HA E-commerce");

  document = addGroup(document, {
    title: "VPC Production", position: { x: 50, y: 50 }, size: { width: 1100, height: 400 }, accent: "#ff9900"
  });
  document = addCloudService(document, { ...service("aws-cloudfront"), position: { x: 100, y: 200 } });
  document = addCloudService(document, { ...service("aws-elb"), position: { x: 300, y: 200 } });
  document = addCloudService(document, { ...service("aws-ecs"), position: { x: 550, y: 120 } });
  document = addCloudService(document, { ...service("aws-ecs"), position: { x: 550, y: 280 } });
  document = addCloudService(document, { ...service("aws-rds"), position: { x: 800, y: 120 } });
  document = addCloudService(document, { ...service("aws-dynamodb"), position: { x: 800, y: 280 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "HTTPS" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Frontend" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[3].id, label: "Backend API" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Internal HTTP" });
  document = linkCloudServices(document, { sourceId: document.nodes[3].id, targetId: document.nodes[4].id, label: "SQL Queries" });
  document = linkCloudServices(document, { sourceId: document.nodes[3].id, targetId: document.nodes[5].id, label: "NoSQL Data" });

  document = addAnnotation(document, {
    text: "High-availability E-commerce architecture using CloudFront for CDN, Application Load Balancer to ECS containers, with relational and NoSQL databases.",
    position: { x: 100, y: 350 }
  });
  return document;
};

const createAwsDataLake = () => {
  let document = createArchitectureDocument("AWS Data Lake");
  document = addGroup(document, { title: "Data Analytics", position: { x: 50, y: 50 }, size: { width: 1000, height: 300 }, accent: "#ff9900" });
  document = addCloudService(document, { ...service("aws-s3"), position: { x: 100, y: 150 } });
  document = addCloudService(document, { ...service("aws-glue"), position: { x: 350, y: 150 } });
  document = addCloudService(document, { ...service("aws-athena"), position: { x: 600, y: 150 } });
  document = addCloudService(document, { ...service("aws-redshift"), position: { x: 850, y: 150 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Crawl Data" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Catalog Metadata" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Federated Query" });

  document = addAnnotation(document, {
    text: "Serverless data lake architecture using S3 for storage, Glue for ETL, Athena for ad-hoc querying, and Redshift for data warehousing.",
    position: { x: 100, y: 250 }
  });
  return document;
};

const createAzureMicroservices = () => {
  let document = createArchitectureDocument("Azure Microservices");
  document = addGroup(document, { title: "AKS Cluster Environment", position: { x: 50, y: 50 }, size: { width: 1000, height: 400 }, accent: "#0078d4" });
  document = addCloudService(document, { ...service("azure-front-door"), position: { x: 100, y: 200 } });
  document = addCloudService(document, { ...service("azure-aks"), position: { x: 350, y: 200 } });
  document = addCloudService(document, { ...service("azure-service-bus"), position: { x: 600, y: 100 } });
  document = addCloudService(document, { ...service("azure-cosmos-db"), position: { x: 850, y: 100 } });
  document = addCloudService(document, { ...service("azure-key-vault"), position: { x: 600, y: 300 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Global Routing" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Publish Events" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Process & Store" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[4].id, label: "Fetch Secrets" });

  document = addAnnotation(document, {
    text: "Microservices architecture on AKS with Front Door for routing, Service Bus for asynchronous messaging, and Key Vault for secrets.",
    position: { x: 100, y: 350 }
  });
  return document;
};

const createAzureServerlessIntegration = () => {
  let document = createArchitectureDocument("Azure Enterprise Integration");
  document = addGroup(document, { title: "Integration Platform", position: { x: 50, y: 50 }, size: { width: 1000, height: 300 }, accent: "#0078d4" });
  document = addCloudService(document, { ...service("azure-event-grid"), position: { x: 100, y: 150 } });
  document = addCloudService(document, { ...service("azure-logic-apps"), position: { x: 350, y: 150 } });
  document = addCloudService(document, { ...service("azure-functions"), position: { x: 600, y: 150 } });
  document = addCloudService(document, { ...service("azure-sql-database"), position: { x: 850, y: 150 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Trigger Workflow" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Custom Logic" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Persist State" });

  document = addAnnotation(document, {
    text: "Event-driven enterprise integration using Event Grid to trigger Logic Apps workflows, which call Azure Functions.",
    position: { x: 100, y: 250 }
  });
  return document;
};

const createAzureAiAnalytics = () => {
  let document = createArchitectureDocument("Azure AI & Analytics");
  document = addGroup(document, { title: "Analytics Pipeline", position: { x: 50, y: 50 }, size: { width: 1000, height: 300 }, accent: "#0078d4" });
  document = addCloudService(document, { ...service("azure-event-hubs"), position: { x: 100, y: 150 } });
  document = addCloudService(document, { ...service("azure-storage"), position: { x: 350, y: 150 } });
  document = addCloudService(document, { ...service("azure-synapse"), position: { x: 600, y: 150 } });
  document = addCloudService(document, { ...service("azure-search"), position: { x: 850, y: 150 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Stream Capture" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Data Prep & Query" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Index Insights" });

  document = addAnnotation(document, {
    text: "Real-time analytics pipeline ingesting via Event Hubs, storing in Data Lake (Storage), analyzing in Synapse, and indexing in Cognitive Search.",
    position: { x: 100, y: 250 }
  });
  return document;
};

const createGcpGlobalWebApp = () => {
  let document = createArchitectureDocument("GCP Global Web Platform");
  document = addGroup(document, { title: "Serverless Platform", position: { x: 50, y: 50 }, size: { width: 1000, height: 400 }, accent: "#34a853" });
  document = addCloudService(document, { ...service("gcp-apigee"), position: { x: 100, y: 200 } });
  document = addCloudService(document, { ...service("gcp-cloud-run"), position: { x: 350, y: 200 } });
  document = addCloudService(document, { ...service("gcp-cloud-spanner"), position: { x: 650, y: 100 } });
  document = addCloudService(document, { ...service("gcp-cloud-storage"), position: { x: 650, y: 300 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "API Gateway" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Global Transactions" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[3].id, label: "Static Assets" });

  document = addAnnotation(document, {
    text: "Globally scalable web application using Apigee API management, serverless Cloud Run compute, and globally distributed Cloud Spanner.",
    position: { x: 100, y: 350 }
  });
  return document;
};

const createGcpMlOps = () => {
  let document = createArchitectureDocument("GCP MLOps Pipeline");
  document = addGroup(document, { title: "ML Environment", position: { x: 50, y: 50 }, size: { width: 1000, height: 300 }, accent: "#34a853" });
  document = addCloudService(document, { ...service("gcp-cloud-storage"), position: { x: 100, y: 150 } });
  document = addCloudService(document, { ...service("gcp-bigquery"), position: { x: 350, y: 150 } });
  document = addCloudService(document, { ...service("gcp-vertex-ai"), position: { x: 600, y: 150 } });
  document = addCloudService(document, { ...service("gcp-ai-hypercomputer"), position: { x: 850, y: 150 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Load Data" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Feature Prep" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Dist. Training" });

  document = addAnnotation(document, {
    text: "End-to-end Machine Learning pipeline preparing data in BigQuery, training in Vertex AI, and scaling complex models on AI Hypercomputer.",
    position: { x: 100, y: 250 }
  });
  return document;
};

const createGcpSecureEnterprise = () => {
  let document = createArchitectureDocument("GCP Secure Enterprise");
  document = addGroup(document, { title: "Secured Enclave", position: { x: 50, y: 50 }, size: { width: 1000, height: 400 }, accent: "#34a853" });
  document = addCloudService(document, { ...service("gcp-security-command-center"), position: { x: 100, y: 100 } });
  document = addCloudService(document, { ...service("gcp-security-operations"), position: { x: 100, y: 300 } });
  document = addCloudService(document, { ...service("gcp-gke"), position: { x: 400, y: 100 } });
  document = addCloudService(document, { ...service("gcp-alloydb"), position: { x: 400, y: 300 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[2].id, label: "Posture Management" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[3].id, label: "Threat Detection" });
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Database Access" });

  document = addAnnotation(document, {
    text: "Secure enterprise environment with continuous threat monitoring on GKE clusters and AlloyDB databases using Security Command Center.",
    position: { x: 100, y: 380 }
  });
  return document;
};

const createAwsMlPipeline = () => {
  let document = createArchitectureDocument("AWS ML Pipeline");
  document = addGroup(document, { title: "Model Inference", position: { x: 50, y: 50 }, size: { width: 1000, height: 300 }, accent: "#ff9900" });
  document = addCloudService(document, { ...service("aws-s3"), position: { x: 100, y: 150 } });
  document = addCloudService(document, { ...service("aws-sagemaker"), position: { x: 350, y: 150 } });
  document = addCloudService(document, { ...service("aws-lambda"), position: { x: 600, y: 150 } });
  document = addCloudService(document, { ...service("aws-api-gateway"), position: { x: 850, y: 150 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Training Data" });
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Model Artifacts" });
  document = linkCloudServices(document, { sourceId: document.nodes[3].id, targetId: document.nodes[2].id, label: "Invoke Prediction" });

  document = addAnnotation(document, {
    text: "ML pipeline storing datasets in S3, training models in SageMaker, and serving predictions via Lambda and API Gateway.",
    position: { x: 100, y: 250 }
  });
  return document;
};

const createMultiCloudDr = () => {
  let document = createArchitectureDocument("Multi-Cloud Active-Active");
  document = addGroup(document, { title: "Global DNS", position: { x: 50, y: 50 }, size: { width: 300, height: 400 }, accent: "#475569" });
  document = addGroup(document, { title: "AWS Region", position: { x: 400, y: 50 }, size: { width: 300, height: 180 }, accent: "#ff9900" });
  document = addGroup(document, { title: "Azure Region", position: { x: 400, y: 250 }, size: { width: 300, height: 180 }, accent: "#0078d4" });
  document = addGroup(document, { title: "GCP Region", position: { x: 750, y: 150 }, size: { width: 300, height: 180 }, accent: "#34a853" });

  document = addCloudService(document, { ...service("aws-route-53"), position: { x: 150, y: 200 } });
  document = addCloudService(document, { ...service("aws-eks"), position: { x: 450, y: 100 } });
  document = addCloudService(document, { ...service("azure-aks"), position: { x: 450, y: 300 } });
  document = addCloudService(document, { ...service("gcp-gke"), position: { x: 800, y: 200 } });

  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Latency Routing" });
  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[2].id, label: "Latency Routing" });
  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[3].id, label: "Latency Routing" });

  document = addAnnotation(document, {
    text: "Multi-cloud active-active architecture using Route 53 DNS for global traffic distribution across Kubernetes clusters in AWS, Azure, and GCP.",
    position: { x: 100, y: 400 }
  });
  return document;
};



const createAwsFraudDetection = () => {
  let document = createArchitectureDocument("AWS Real-Time Fraud Detection");
  
  document = addGroup(document, { title: "Ingestion & Streaming", position: { x: 50, y: 50 }, size: { width: 350, height: 400 }, accent: "#ff9900" });
  document = addGroup(document, { title: "Real-time Processing & ML", position: { x: 450, y: 50 }, size: { width: 400, height: 400 }, accent: "#ff9900" });
  document = addGroup(document, { title: "Data Lake & Analytics", position: { x: 900, y: 50 }, size: { width: 400, height: 400 }, accent: "#ff9900" });

  // 10 nodes
  document = addCloudService(document, { ...service("aws-api-gateway"), position: { x: 100, y: 120 } }); // 0
  document = addCloudService(document, { ...service("aws-eventbridge"), position: { x: 250, y: 250 } }); // 1 (acting as Kinesis/Stream)
  document = addCloudService(document, { ...service("aws-lambda"), position: { x: 500, y: 250 } }); // 2
  document = addCloudService(document, { ...service("aws-dynamodb"), position: { x: 700, y: 120 } }); // 3
  document = addCloudService(document, { ...service("aws-sagemaker"), position: { x: 700, y: 350 } }); // 4
  document = addCloudService(document, { ...service("aws-s3"), position: { x: 950, y: 250 } }); // 5
  document = addCloudService(document, { ...service("aws-glue"), position: { x: 1100, y: 250 } }); // 6
  document = addCloudService(document, { ...service("aws-athena"), position: { x: 1100, y: 100 } }); // 7
  document = addCloudService(document, { ...service("aws-ecs"), position: { x: 1100, y: 380 } }); // 8 (Dashboard UI)
  document = addCloudService(document, { ...service("aws-cloudwatch"), position: { x: 500, y: 100 } }); // 9

  // Non-linear edges
  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "Stream events" }); // 0
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[2].id, label: "Process batch" }); // 1
  document = linkCloudServices(document, { sourceId: document.nodes[1].id, targetId: document.nodes[5].id, label: "Raw archive" }); // 2
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Lookup profile" }); // 3
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[4].id, label: "Score transaction" }); // 4
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[9].id, label: "Metrics" }); // 5
  document = linkCloudServices(document, { sourceId: document.nodes[5].id, targetId: document.nodes[6].id, label: "ETL" }); // 6
  document = linkCloudServices(document, { sourceId: document.nodes[6].id, targetId: document.nodes[7].id, label: "Query prep" }); // 7
  document = linkCloudServices(document, { sourceId: document.nodes[8].id, targetId: document.nodes[7].id, label: "Ad-hoc query" }); // 8

  document = addAnnotation(document, {
    text: "Complex non-linear event-driven architecture mapping real-time streams to Lambda and S3, with ML inference via SageMaker and analytical querying.",
    position: { x: 100, y: 500 }
  });

  // Animations
  document = addAnimationStep(document, {
    title: "1. Event Ingestion",
    actions: [
      { type: "highlight", targetId: document.nodes[0].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[0].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[1].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "2. Real-Time ML Inference",
    actions: [
      { type: "show-edge", targetId: document.edges[1].id, durationMs: 400 },
      { type: "highlight", targetId: document.nodes[2].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[3].id, durationMs: 400 },
      { type: "highlight", targetId: document.nodes[3].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[4].id, durationMs: 400 },
      { type: "highlight", targetId: document.nodes[4].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "3. Archiving & Analytics",
    actions: [
      { type: "show-edge", targetId: document.edges[2].id, durationMs: 600 },
      { type: "highlight", targetId: document.nodes[5].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[6].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[6].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[7].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[7].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "4. Reporting Dashboard",
    actions: [
      { type: "highlight", targetId: document.nodes[8].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[8].id, durationMs: 600 },
      { type: "highlight", targetId: document.nodes[9].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[5].id, durationMs: 400 }
    ]
  });

  return document;
};

const createGcpGlobalEcommerce = () => {
  let document = createArchitectureDocument("GCP AI E-Commerce");
  
  document = addGroup(document, { title: "Frontend Edge", position: { x: 50, y: 50 }, size: { width: 300, height: 400 }, accent: "#34a853" });
  document = addGroup(document, { title: "Microservices & Events", position: { x: 400, y: 50 }, size: { width: 400, height: 400 }, accent: "#34a853" });
  document = addGroup(document, { title: "Data & AI", position: { x: 850, y: 50 }, size: { width: 450, height: 400 }, accent: "#34a853" });

  // 10 nodes
  document = addCloudService(document, { ...service("gcp-apigee"), position: { x: 100, y: 250 } }); // 0
  document = addCloudService(document, { ...service("gcp-cloud-storage"), position: { x: 100, y: 100 } }); // 1 (Static assets)
  document = addCloudService(document, { ...service("gcp-cloud-run"), position: { x: 250, y: 250 } }); // 2
  document = addCloudService(document, { ...service("gcp-gke"), position: { x: 450, y: 250 } }); // 3
  document = addCloudService(document, { ...service("gcp-security-command-center"), position: { x: 450, y: 100 } }); // 4
  document = addCloudService(document, { ...service("gcp-cloud-spanner"), position: { x: 650, y: 100 } }); // 5
  document = addCloudService(document, { ...service("gcp-pubsub"), position: { x: 650, y: 350 } }); // 6
  document = addCloudService(document, { ...service("gcp-bigquery"), position: { x: 900, y: 350 } }); // 7
  document = addCloudService(document, { ...service("gcp-vertex-ai"), position: { x: 1100, y: 350 } }); // 8
  document = addCloudService(document, { ...service("gcp-looker"), position: { x: 1100, y: 200 } }); // 9

  // Non-linear edges
  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[1].id, label: "CDN route" }); // 0
  document = linkCloudServices(document, { sourceId: document.nodes[0].id, targetId: document.nodes[2].id, label: "API route" }); // 1
  document = linkCloudServices(document, { sourceId: document.nodes[2].id, targetId: document.nodes[3].id, label: "Internal RPC" }); // 2
  document = linkCloudServices(document, { sourceId: document.nodes[4].id, targetId: document.nodes[3].id, label: "Monitor" }); // 3
  document = linkCloudServices(document, { sourceId: document.nodes[3].id, targetId: document.nodes[5].id, label: "Transactions" }); // 4
  document = linkCloudServices(document, { sourceId: document.nodes[3].id, targetId: document.nodes[6].id, label: "Async Events" }); // 5
  document = linkCloudServices(document, { sourceId: document.nodes[6].id, targetId: document.nodes[7].id, label: "Sink" }); // 6
  document = linkCloudServices(document, { sourceId: document.nodes[7].id, targetId: document.nodes[8].id, label: "Train Models" }); // 7
  document = linkCloudServices(document, { sourceId: document.nodes[8].id, targetId: document.nodes[2].id, label: "Predict via API" }); // 8
  document = linkCloudServices(document, { sourceId: document.nodes[7].id, targetId: document.nodes[9].id, label: "BI Dashboards" }); // 9

  document = addAnnotation(document, {
    text: "Globally scalable retail architecture heavily utilizing AI for real-time recommendations fed by events, and globally consistent inventory tracking via Spanner.",
    position: { x: 100, y: 500 }
  });

  // Animations
  document = addAnimationStep(document, {
    title: "1. Client Request",
    actions: [
      { type: "highlight", targetId: document.nodes[0].id, durationMs: 400 },
      { type: "show-edge", targetId: document.edges[0].id, durationMs: 400 },
      { type: "show-edge", targetId: document.edges[1].id, durationMs: 400 },
      { type: "highlight", targetId: document.nodes[1].id, durationMs: 300 },
      { type: "highlight", targetId: document.nodes[2].id, durationMs: 300 }
    ]
  });
  document = addAnimationStep(document, {
    title: "2. Core Transaction & Security",
    actions: [
      { type: "show-edge", targetId: document.edges[2].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[3].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[3].id, durationMs: 300 },
      { type: "highlight", targetId: document.nodes[4].id, durationMs: 400 },
      { type: "show-edge", targetId: document.edges[4].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[5].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "3. Event Broadcasting",
    actions: [
      { type: "show-edge", targetId: document.edges[5].id, durationMs: 600 },
      { type: "highlight", targetId: document.nodes[6].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[6].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[7].id, durationMs: 500 }
    ]
  });
  document = addAnimationStep(document, {
    title: "4. AI Loop & Analytics",
    actions: [
      { type: "show-edge", targetId: document.edges[7].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[8].id, durationMs: 500 },
      { type: "show-edge", targetId: document.edges[8].id, durationMs: 800 },
      { type: "show-edge", targetId: document.edges[9].id, durationMs: 500 },
      { type: "highlight", targetId: document.nodes[9].id, durationMs: 500 }
    ]
  });

  return document;
};


export const architectureTemplates: ArchitectureTemplate[] = [
  {
    id: "aws-fraud-detection",
    name: "AWS Fraud Detection (Animated)",
    description: "Complex non-linear data streaming and ML inference",
    createDocument: createAwsFraudDetection
  },
  {
    id: "gcp-ai-ecommerce",
    name: "GCP AI E-Commerce (Animated)",
    description: "Global backend with real-time Vertex AI recommendations",
    createDocument: createGcpGlobalEcommerce
  },
  {
    id: "serverless-api",
    name: "Serverless API",
    description: "API Gateway, Lambda, and DynamoDB",
    createDocument: createServerlessApi
  },
  {
    id: "event-pipeline",
    name: "Event Pipeline",
    description: "EventBridge, orchestration, compute, and storage",
    createDocument: createEventDrivenPipeline
  },
  {
    id: "kubernetes-app",
    name: "Kubernetes App",
    description: "Virtual network, AKS, and Cosmos DB",
    createDocument: createKubernetesApp
  },
  {
    id: "gcp-data-pipeline",
    name: "GCP Data Pipeline",
    description: "Pub/Sub, Cloud Storage, BigQuery, Vertex AI",
    createDocument: createGcpDataPipeline
  },
  {
    id: "azure-web-app",
    name: "Azure Secure Web App",
    description: "App Gateway, App Service, SQL Database, Key Vault",
    createDocument: createAzureWebApp
  }
,
  {
    id: "aws-ecommerce-ha",
    name: "AWS HA E-commerce",
    description: "CloudFront, ELB, ECS, RDS, DynamoDB",
    createDocument: createAwsEcommerceHa
  },
  {
    id: "aws-data-lake",
    name: "AWS Data Lake",
    description: "S3, Glue, Athena, Redshift",
    createDocument: createAwsDataLake
  },
  {
    id: "azure-microservices",
    name: "Azure Microservices",
    description: "Front Door, AKS, Service Bus, Cosmos DB, Key Vault",
    createDocument: createAzureMicroservices
  },
  {
    id: "azure-serverless-integration",
    name: "Azure Enterprise Integration",
    description: "Event Grid, Logic Apps, Functions, SQL Database",
    createDocument: createAzureServerlessIntegration
  },
  {
    id: "azure-ai-analytics",
    name: "Azure AI & Analytics",
    description: "Event Hubs, Storage, Synapse, Search",
    createDocument: createAzureAiAnalytics
  },
  {
    id: "gcp-global-web-app",
    name: "GCP Global Web Platform",
    description: "Apigee, Cloud Run, Cloud Spanner, Cloud Storage",
    createDocument: createGcpGlobalWebApp
  },
  {
    id: "gcp-ml-ops",
    name: "GCP MLOps Pipeline",
    description: "Cloud Storage, BigQuery, Vertex AI, AI Hypercomputer",
    createDocument: createGcpMlOps
  },
  {
    id: "gcp-secure-enterprise",
    name: "GCP Secure Enterprise",
    description: "Security Command Center, GKE, AlloyDB",
    createDocument: createGcpSecureEnterprise
  },
  {
    id: "aws-ml-pipeline",
    name: "AWS ML Pipeline",
    description: "S3, SageMaker, Lambda, API Gateway",
    createDocument: createAwsMlPipeline
  },
  {
    id: "multi-cloud-dr",
    name: "Multi-Cloud Active-Active",
    description: "Route 53, EKS, AKS, GKE",
    createDocument: createMultiCloudDr
  }
];
