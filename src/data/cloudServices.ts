import type { CloudServiceTemplate } from "../domain/architecture";

export const cloudServices: CloudServiceTemplate[] = [
  {
    serviceId: "aws-api-gateway",
    name: "API Gateway",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_Amazon-API-Gateway_48.svg"
  },
  {
    serviceId: "aws-ec2",
    name: "EC2",
    provider: "AWS",
    category: "Compute",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Compute/48/Arch_Amazon-EC2_48.svg"
  },
  {
    serviceId: "aws-lambda",
    name: "Lambda",
    provider: "AWS",
    category: "Compute",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Compute/48/Arch_AWS-Lambda_48.svg"
  },
  {
    serviceId: "aws-eks",
    name: "EKS",
    provider: "AWS",
    category: "Containers",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Containers/48/Arch_Amazon-Elastic-Kubernetes-Service_48.svg"
  },
  {
    serviceId: "aws-s3",
    name: "S3 Bucket",
    provider: "AWS",
    category: "Storage",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Storage/48/Arch_Amazon-Simple-Storage-Service_48.svg"
  },
  {
    serviceId: "aws-dynamodb",
    name: "DynamoDB",
    provider: "AWS",
    category: "Database",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Databases/48/Arch_Amazon-DynamoDB_48.svg"
  },
  {
    serviceId: "aws-rds",
    name: "RDS",
    provider: "AWS",
    category: "Database",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Databases/48/Arch_Amazon-RDS_48.svg"
  },
  {
    serviceId: "aws-cloudfront",
    name: "CloudFront",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_Amazon-CloudFront_48.svg"
  },
  {
    serviceId: "aws-vpc",
    name: "VPC",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_Amazon-Virtual-Private-Cloud_48.svg"
  },
  {
    serviceId: "aws-route-53",
    name: "Route 53",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_Amazon-Route-53_48.svg"
  },
  {
    serviceId: "aws-elb",
    name: "Elastic Load Balancing",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_Elastic-Load-Balancing_48.svg"
  },
  {
    serviceId: "aws-privatelink",
    name: "PrivateLink",
    provider: "AWS",
    category: "Networking",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Networking-Content-Delivery/48/Arch_AWS-PrivateLink_48.svg"
  },
  {
    serviceId: "aws-eventbridge",
    name: "EventBridge",
    provider: "AWS",
    category: "Messaging",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Application-Integration/48/Arch_Amazon-EventBridge_48.svg"
  },
  {
    serviceId: "aws-step-functions",
    name: "Step Functions",
    provider: "AWS",
    category: "Integration",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Application-Integration/48/Arch_AWS-Step-Functions_48.svg"
  },
  {
    serviceId: "aws-athena",
    name: "Athena",
    provider: "AWS",
    category: "Analytics",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Analytics/48/Arch_Amazon-Athena_48.svg"
  },
  {
    serviceId: "aws-redshift",
    name: "Redshift",
    provider: "AWS",
    category: "Analytics",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Analytics/48/Arch_Amazon-Redshift_48.svg"
  },
  {
    serviceId: "aws-glue",
    name: "Glue",
    provider: "AWS",
    category: "Analytics",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Analytics/48/Arch_AWS-Glue_48.svg"
  },
  {
    serviceId: "aws-sagemaker",
    name: "SageMaker",
    provider: "AWS",
    category: "Analytics",
    accent: "#ff9900",
    iconPath:
      "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Analytics/48/Arch_Amazon-SageMaker_48.svg"
  },
  {
    serviceId: "azure-app-service",
    name: "App Service",
    provider: "Azure",
    category: "Compute",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/App-Services.svg"
  },
  {
    serviceId: "azure-functions",
    name: "Functions",
    provider: "Azure",
    category: "Compute",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Function-Apps.svg"
  },
  {
    serviceId: "azure-cosmos-db",
    name: "Cosmos DB",
    provider: "Azure",
    category: "Database",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Azure-Cosmos-DB.svg"
  },
  {
    serviceId: "azure-aks",
    name: "Kubernetes Service",
    provider: "Azure",
    category: "Containers",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Kubernetes-Services.svg"
  },
  {
    serviceId: "azure-storage",
    name: "Storage Account",
    provider: "Azure",
    category: "Storage",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Storage-Accounts.svg"
  },
  {
    serviceId: "azure-virtual-network",
    name: "Virtual Network",
    provider: "Azure",
    category: "Networking",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Virtual-Networks.svg"
  },
  {
    serviceId: "azure-event-grid",
    name: "Event Grid",
    provider: "Azure",
    category: "Messaging",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Event-Grid-Domains.svg"
  },
  {
    serviceId: "azure-front-door",
    name: "Front Door",
    provider: "Azure",
    category: "Networking",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Front-Doors.svg"
  },
  {
    serviceId: "azure-load-balancer",
    name: "Load Balancer",
    provider: "Azure",
    category: "Networking",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Load-Balancers.svg"
  },
  {
    serviceId: "azure-application-gateway",
    name: "Application Gateway",
    provider: "Azure",
    category: "Networking",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Application-Gateways.svg"
  },
  {
    serviceId: "azure-service-bus",
    name: "Service Bus",
    provider: "Azure",
    category: "Messaging",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Service-Bus.svg"
  },
  {
    serviceId: "azure-event-hubs",
    name: "Event Hubs",
    provider: "Azure",
    category: "Messaging",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Event-Hubs.svg"
  },
  {
    serviceId: "azure-container-instances",
    name: "Container Instances",
    provider: "Azure",
    category: "Containers",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Container-Instances.svg"
  },
  {
    serviceId: "azure-container-registry",
    name: "Container Registry",
    provider: "Azure",
    category: "Containers",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Container-Registries.svg"
  },
  {
    serviceId: "azure-postgresql",
    name: "Azure Database for PostgreSQL",
    provider: "Azure",
    category: "Database",
    accent: "#0078d4",
    iconPath:
      "/cloud-icons/azure/azure-icons/Azure-Database-PostgreSQL-Server.svg"
  },
  {
    serviceId: "azure-active-directory",
    name: "Azure Active Directory",
    provider: "Azure",
    category: "Identity",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Azure-Active-Directory.svg"
  },
  {
    serviceId: "azure-synapse",
    name: "Synapse Analytics",
    provider: "Azure",
    category: "Analytics",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Azure-Synapse-Analytics.svg"
  },
  {
    serviceId: "gcp-compute-engine",
    name: "Compute Engine",
    provider: "GCP",
    category: "Compute",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/unique-icons/Compute Engine/SVG/ComputeEngine-512-color-rgb.svg"
  },
  {
    serviceId: "gcp-cloud-run",
    name: "Cloud Run",
    provider: "GCP",
    category: "Compute",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/unique-icons/Cloud Run/SVG/CloudRun-512-color-rgb.svg"
  },
  {
    serviceId: "gcp-gke",
    name: "GKE",
    provider: "GCP",
    category: "Containers",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/GKE/SVG/GKE-512-color.svg"
  },
  {
    serviceId: "gcp-cloud-storage",
    name: "Cloud Storage",
    provider: "GCP",
    category: "Storage",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/unique-icons/Cloud Storage/SVG/Cloud_Storage-512-color.svg"
  },
  {
    serviceId: "gcp-bigquery",
    name: "BigQuery",
    provider: "GCP",
    category: "Analytics",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/BigQuery/SVG/BigQuery-512-color.svg"
  },
  {
    serviceId: "gcp-apigee",
    name: "Apigee",
    provider: "GCP",
    category: "Networking",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Apigee/SVG/Apigee-512-color-rgb.svg"
  },
  {
    serviceId: "gcp-alloydb",
    name: "AlloyDB",
    provider: "GCP",
    category: "Database",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/AlloyDB/SVG/AlloyDB-512-color.svg"
  },
  {
    serviceId: "gcp-cloud-sql",
    name: "Cloud SQL",
    provider: "GCP",
    category: "Database",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/unique-icons/Cloud SQL/SVG/CloudSQL-512-color.svg"
  },
  {
    serviceId: "gcp-cloud-spanner",
    name: "Cloud Spanner",
    provider: "GCP",
    category: "Database",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/unique-icons/Cloud Spanner/SVG/CloudSpanner-512-color.svg"
  },
  {
    serviceId: "gcp-pubsub",
    name: "Pub/Sub",
    provider: "GCP",
    category: "Messaging",
    accent: "#34a853",
    iconPath:
      "/cloud-icons/gcp/category-icons/Integration Services/SVG/IntegrationServices-512-color.svg"
  },
  {
    serviceId: "gcp-looker",
    name: "Looker",
    provider: "GCP",
    category: "Analytics",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Looker/SVG/Looker-512-color.svg"
  },
  {
    serviceId: "gcp-vertex-ai",
    name: "Vertex AI",
    provider: "GCP",
    category: "AI/ML",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Vertex AI/SVG/VertexAI-512-color.svg"
  },
  {
    serviceId: "gcp-anthos",
    name: "Anthos",
    provider: "GCP",
    category: "Containers",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Anthos/SVG/Anthos-512-color.svg"
  },
  {
    serviceId: "aws-cloudwatch",
    name: "CloudWatch",
    provider: "AWS",
    category: "Management",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Management-Tools/48/Arch_Amazon-CloudWatch_48.svg"
  },
  {
    serviceId: "aws-ecs",
    name: "ECS",
    provider: "AWS",
    category: "Containers",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Containers/48/Arch_Amazon-Elastic-Container-Service_48.svg"
  },
  {
    serviceId: "aws-ecr",
    name: "ECR",
    provider: "AWS",
    category: "Containers",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Containers/48/Arch_Amazon-Elastic-Container-Registry_48.svg"
  },
  {
    serviceId: "aws-cognito",
    name: "Cognito",
    provider: "AWS",
    category: "Security",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Security-Identity/48/Arch_Amazon-Cognito_48.svg"
  },
  {
    serviceId: "azure-sql-database",
    name: "SQL Database",
    provider: "Azure",
    category: "Database",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/SQL-Database.svg"
  },
  {
    serviceId: "azure-search",
    name: "Cognitive Search",
    provider: "Azure",
    category: "Analytics",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Search.svg"
  },
  {
    serviceId: "azure-key-vault",
    name: "Key Vault",
    provider: "Azure",
    category: "Security",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Key-Vaults.svg"
  },
  {
    serviceId: "azure-virtual-machine",
    name: "Virtual Machine",
    provider: "Azure",
    category: "Compute",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Virtual-Machine.svg"
  },
  {
    serviceId: "azure-logic-apps",
    name: "Logic Apps",
    provider: "Azure",
    category: "Integration",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Logic-Apps.svg"
  },
  {
    serviceId: "aws-waf",
    name: "WAF",
    provider: "AWS",
    category: "Security",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Security-Identity/48/Arch_Amazon-Cognito_48.svg"
  },
  {
    serviceId: "aws-shield",
    name: "Shield",
    provider: "AWS",
    category: "Security",
    accent: "#ff9900",
    iconPath: "/cloud-icons/aws/Architecture-Service-Icons_01302026/Arch_Security-Identity/48/Arch_Amazon-Cognito_48.svg"
  },
  {
    serviceId: "azure-firewall",
    name: "Firewall",
    provider: "Azure",
    category: "Security",
    accent: "#0078d4",
    iconPath: "/cloud-icons/azure/azure-icons/Key-Vaults.svg"
  },
  {
    serviceId: "gcp-cloud-armor",
    name: "Cloud Armor",
    provider: "GCP",
    category: "Security",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Security Command Center/SVG/SecurityCommandCenter-512-color.svg"
  },
  {
    serviceId: "gcp-security-command-center",
    name: "Security Command Center",
    provider: "GCP",
    category: "Security",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Security Command Center/SVG/SecurityCommandCenter-512-color.svg"
  },
  {
    serviceId: "gcp-security-operations",
    name: "Security Operations",
    provider: "GCP",
    category: "Security",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/Security Operations/SVG/SecOps-512-color-rgb.svg"
  },
  {
    serviceId: "gcp-ai-hypercomputer",
    name: "AI Hypercomputer",
    provider: "GCP",
    category: "AI/ML",
    accent: "#34a853",
    iconPath: "/cloud-icons/gcp/unique-icons/AI Hypercomputer/SVG/AIHypercomputer-512-color.svg"
  }
];
