import {
  AuthResponse,
  LoginCredentials,
  RegisterCredentials,
  Sweet,
  SearchParams,
  
  RestockRequest,
} from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorData.message || 'An error occurred'
    );
  }

  return response;
}

export const authApi = {
  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.message || 'Registration failed'
      );
    }

    return response.json();
  },

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(response.status, errorData.message || 'Login failed');
    }

    return response.json();
  },
};

export const sweetApi = {
  async getAllSweets(): Promise<Sweet[]> {
    const response = await fetchWithAuth('/sweets');
    return response.json();
  },

  async searchSweets(params: SearchParams): Promise<Sweet[]> {
    const queryParams = new URLSearchParams();
    if (params.name) queryParams.append('name', params.name);
    if (params.category) queryParams.append('category', params.category);
    if (params.minPrice) queryParams.append('minPrice', params.minPrice.toString());
    if (params.maxPrice) queryParams.append('maxPrice', params.maxPrice.toString());

    const response = await fetchWithAuth(`/sweets/search?${queryParams}`);
    return response.json();
  },

  async addSweet(sweet: Omit<Sweet, 'id'>): Promise<Sweet> {
    const response = await fetchWithAuth('/sweets', {
      method: 'POST',
      body: JSON.stringify(sweet),
    });
    return response.json();
  },

  async updateSweet(id: string, sweet: Partial<Sweet>): Promise<Sweet> {
    const response = await fetchWithAuth(`/sweets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(sweet),
    });
    return response.json();
  },
  
  async deleteSweet(id: string): Promise<void> {
    console.log(id);
    
    await fetchWithAuth(`/sweets/${id}`, {
      method: 'DELETE',

    });
  },

  // async purchaseSweet(id: string, request: PurchaseRequest): Promise<Sweet> {
  //   const response = await fetchWithAuth(`/sweets/${id}/purchase`, {
  //     method: 'POST',
  //     body: JSON.stringify(request),
  //   });
  //   return response.json();
  // },

  async purchaseSweet(id: string): Promise<Sweet> {
  const response = await fetchWithAuth(`/sweets/${id}/purchase`, {
    method: 'POST',
  });

  const data = await response.json();

  // 🔥 IMPORTANT: return ONLY the sweet object
  return data.sweet;
},

  async restockSweet(id: string, request: RestockRequest): Promise<Sweet> {
    const response = await fetchWithAuth(`/sweets/${id}/restock`, {
      method: 'POST',
      body: JSON.stringify(request),
    });
    return response.json();
  },
};

export { ApiError };
