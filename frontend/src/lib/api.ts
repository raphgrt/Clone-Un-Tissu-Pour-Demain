import { User, CreateRoleData, UpdateRoleData, AssignRoleData, Role, Event, CreateEventData, UpdateEventData, ParticipationStatus } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

class ApiService {
  private async getAuthHeaders() {
    const token = localStorage.getItem('auth_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
    return response.json();
  }

  // GESTION DES UTILISATEURS
  async getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<User[]>(response);
  }

  async getUser(id: number): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<User>(response);
  }

  async updateUser(id: number, data: Partial<User>): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<User>(response);
  }

  async deleteUser(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  // GESTION DES RÔLES
  async getRoles(): Promise<Role[]> {
    const response = await fetch(`${API_BASE_URL}/roles`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<Role[]>(response);
  }

  async getRole(id: number): Promise<Role> {
    const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<Role>(response);
  }

  async createRole(data: CreateRoleData): Promise<Role> {
    const response = await fetch(`${API_BASE_URL}/roles`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Role>(response);
  }

  async updateRole(id: number, data: UpdateRoleData): Promise<Role> {
    const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Role>(response);
  }

  async deleteRole(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/roles/${id}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  async assignRole(data: AssignRoleData): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/roles/assign`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async removeUserRole(userId: number, roleId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/roles/assign/${userId}/${roleId}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  async getUserRoles(userId: number): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/roles/user/${userId}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any[]>(response);
  }

  // SOCIAL NETWORKING FEATURES
  
  // User Profile Methods
  async getUserProfile(userId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/users/${userId}/profile`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any>(response);
  }

  async updateUserProfileWithFile(userId: number, formData: FormData): Promise<any> {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
      throw new Error('Non authentifié');
    }
    
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        // Ne PAS inclure Content-Type pour multipart/form-data
        // Le navigateur le définira automatiquement avec la boundary
      },
      body: formData,
    });
    return this.handleResponse<any>(response);
  }

  // Friends Methods
  async getFriends(): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/friends`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any[]>(response);
  }

  async getFriendRequests(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/friends/requests`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any>(response);
  }

  async sendFriendRequest(receiverId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/friends/request`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ receiverId }),
    });
    return this.handleResponse<any>(response);
  }

  async respondToFriendRequest(requestId: number, status: 'ACCEPTED' | 'DECLINED'): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/friends/request/${requestId}`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return this.handleResponse<any>(response);
  }

  async removeFriend(friendId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/friends/${friendId}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  async getFriendshipStatus(userId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/friends/status/${userId}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any>(response);
  }

  async areFriends(userId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/friends/are-friends/${userId}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any>(response);
  }

  // Search Methods
  async searchUsers(query: string): Promise<any[]> {
    const response = await fetch(`${API_BASE_URL}/users/search?q=${encodeURIComponent(query)}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any[]>(response);
  }

  // Health Check
  async healthCheck(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/health`);
    return this.handleResponse<any>(response);
  }

  // GESTION DES ÉVÉNEMENTS
  async getEvents(): Promise<Event[]> {
    const response = await fetch(`${API_BASE_URL}/events`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<Event[]>(response);
  }

  async getEvent(id: number): Promise<Event> {
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<Event>(response);
  }

  async createEvent(data: CreateEventData): Promise<Event> {
    const response = await fetch(`${API_BASE_URL}/events`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Event>(response);
  }

  async updateEvent(id: number, data: UpdateEventData): Promise<Event> {
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse<Event>(response);
  }

  async deleteEvent(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/events/${id}`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  async joinEvent(eventId: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/join`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<any>(response);
  }

  async updateParticipation(eventId: number, status: ParticipationStatus): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/participation`, {
      method: 'PATCH',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
    return this.handleResponse<any>(response);
  }

  async leaveEvent(eventId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/leave`, {
      method: 'DELETE',
      headers: await this.getAuthHeaders(),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Erreur de réseau' }));
      throw new Error(error.message || `Erreur ${response.status}`);
    }
  }

  async getMyEvents(): Promise<Event[]> {
    const response = await fetch(`${API_BASE_URL}/events/my-events`, {
      headers: await this.getAuthHeaders(),
    });
    return this.handleResponse<Event[]>(response);
  }
}

export const apiService = new ApiService();