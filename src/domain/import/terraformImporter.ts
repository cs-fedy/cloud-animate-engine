import { createArchitectureDocument, addCloudService, linkCloudServices } from "../architecture/architectureDocument";
import { cloudServices } from "../../data/cloudServices";
import type { ArchitectureDocument, Point } from "../architecture/types";

export const importFromTerraformPlan = (planJson: string): ArchitectureDocument => {
  const plan = JSON.parse(planJson);
  let document = createArchitectureDocument("Terraform Import");
  
  const resources = plan.planned_values?.root_module?.resources || [];
  const nodes: { id: string, name: string, type: string }[] = [];
  
  resources.forEach((res: any, index: number) => {
    const type = res.type;
    const name = res.name;
    
    // Map terraform type to our service library
    const service = cloudServices.find(s => 
      s.serviceId.includes(type.replace("_", "-")) || 
      type.includes(s.serviceId.replace("-", "_"))
    );
    
    if (service) {
      const position: Point = {
        x: 100 + (index % 4) * 220,
        y: 100 + Math.floor(index / 4) * 140
      };
      
      document = addCloudService(document, {
        ...service,
        name: name,
        position
      });
      
      nodes.push({ id: document.nodes[document.nodes.length - 1].id, name, type });
    }
  });
  
  // Simple heuristic for links (e.g. if one resource references another in its address)
  // This is very basic and would need more complex logic for real plans
  
  return document;
};
