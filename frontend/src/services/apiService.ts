import { API_BASE } from '../config';

// Generic API service
class ApiService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Sales endpoints
  async getSalesOpportunities(): Promise<any[]> {
    return this.request<any[]>('/sales/opportunities/');
  }

  async createSalesOpportunity(data: any): Promise<any> {
    return this.request<any>('/sales/opportunities/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // HRMS endpoints
  async getHrmsEmployees(): Promise<any[]> {
    return this.request<any[]>('/hrms/employees/');
  }

  async createHrmsEmployee(data: any): Promise<any> {
    return this.request<any>('/hrms/employees/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Finance endpoints
  async getFinanceRecords(): Promise<any[]> {
    return this.request<any[]>('/finance/records/');
  }

  async createFinanceRecord(data: any): Promise<any> {
    return this.request<any>('/finance/records/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Projects endpoints
  async getProjects(): Promise<any[]> {
    return this.request<any[]>('/projects/projects/');
  }

  async createProject(data: any): Promise<any> {
    return this.request<any>('/projects/projects/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Travel endpoints
  async getTravelRequests(): Promise<any[]> {
    return this.request<any[]>('/travel/requests/');
  }

  async createTravelRequest(data: any): Promise<any> {
    return this.request<any>('/travel/requests/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Analytics endpoints
  async getSalesAnalytics(): Promise<any> {
    return this.request<any>('/sales/analytics/');
  }

  async getHrmsAnalytics(): Promise<any> {
    return this.request<any>('/hrms/analytics/');
  }

  async getFinanceAnalytics(): Promise<any> {
    return this.request<any>('/finance/analytics/');
  }

  async getProjectAnalytics(): Promise<any> {
    return this.request<any>('/projects/analytics/');
  }

  // Export endpoints
  async exportSalesData(): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/sales/opportunities/export`);
    return response.blob();
  }

  async exportHrmsData(): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/hrms/employees/export`);
    return response.blob();
  }

  async exportFinanceData(): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/finance/records/export`);
    return response.blob();
  }

  async exportProjectData(): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/projects/projects/export`);
    return response.blob();
  }
}

// Create and export the API service instance
export const apiService = new ApiService(API_BASE);

// Export types for better TypeScript support
export interface SalesOpportunity {
  id: number;
  opportunity_id: string;
  client_name: string;
  contact_person: string;
  email: string;
  phone?: string;
  industry: string;
  vertical: string;
  solution: string;
  project_title: string;
  description?: string;
  estimated_value: number;
  estimated_hours?: number;
  probability: number;
  stage: string;
  source: string;
  sales_owner: string;
  expected_close_date?: string;
  priority: string;
  region?: string;
  po_number?: string;
  po_date?: string;
  po_value?: number;
  po_received_date?: string;
  actual_close_date?: string;
  reason_lost?: string;
  competitor?: string;
  next_follow_up?: string;
  created_at: string;
  updated_at?: string;
}

export interface HrmsEmployee {
  id: number;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department: string;
  position: string;
  hire_date: string;
  salary?: number;
  status: string;
  manager_id?: number;
  created_at: string;
  updated_at?: string;
}

export interface FinanceRecord {
  id: number;
  transaction_id: string;
  transaction_type: string;
  amount: number;
  currency: string;
  description: string;
  date: string;
  category: string;
  status: string;
  created_at: string;
  updated_at?: string;
}

export interface Project {
  id: number;
  project_id: string;
  name: string;
  description?: string;
  client_name: string;
  project_manager: string;
  status: string;
  priority: string;
  start_date: string;
  end_date?: string;
  budget?: number;
  currency: string;
  created_at: string;
  updated_at?: string;
}

export interface TravelRequest {
  id: number;
  request_id: string;
  employee_name: string;
  destination: string;
  purpose: string;
  start_date: string;
  end_date: string;
  estimated_cost?: number;
  status: string;
  created_at: string;
  updated_at?: string;
}
