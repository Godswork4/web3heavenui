export interface ArchitectResponse {
  summary: string;
  tasks: Array<{
    title: string;
    description: string;
    required_agent_role: string;
  }>;
}