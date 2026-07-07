// src/services/api.js
// CONNECTED TO SPRING BOOT BACKEND

const API_BASE_URL = 'http://localhost:8080/api';

// Helper functions
const getToken = () => localStorage.getItem('civic_token');
const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('civic_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setAuthData = (token, user) => {
  if (token) localStorage.setItem('civic_token', token);
  if (user) localStorage.setItem('civic_user', JSON.stringify(user));
};

const clearAuthData = () => {
  localStorage.removeItem('civic_token');
  localStorage.removeItem('civic_user');
};

// ============ AUTH API - Matches AuthController ============
export const authAPI = {
  // POST /api/auth/register
  register: async (data) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone || '',
        address: data.address || ''
      })
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Registration failed'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result.message || 'Registration successful. Please verify your email.'
      }
    };
  },

  // GET /api/auth/verify-email?token={token}
  verifyEmail: async (token) => {
    const response = await fetch(`${API_BASE_URL}/auth/verify-email?token=${token}`, {
      method: 'GET'
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Email verification failed'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result.message || 'Email verified successfully'
      }
    };
  },

  // POST /api/auth/resend-verification
  resendVerification: async (email) => {
    const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Failed to resend verification'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result.message || 'Verification email resent'
      }
    };
  },

  // POST /api/auth/login - Returns ApiResponse<AuthResponse>
  login: async (data) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: data.email,
        password: data.password
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Login failed'
          }
        }
      };
    }

    const authData = result.data;
    
    if (authData?.token) {
      setAuthData(authData.token, authData.user);
    }

    return {
      data: {
        success: true,
        message: result.message || 'Login successful',
        user: authData?.user || null,
        token: authData?.token || null
      }
    };
  },

  // POST /api/auth/forgot-password - Returns String directly
  forgotPassword: async (email) => {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email })
    });

    const result = await response.text();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result || 'Password reset request failed'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result || 'Password reset link sent'
      }
    };
  },

  // POST /api/auth/reset-password - Returns ApiResponse<String>
  resetPassword: async (token, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: token,
        newPassword: password
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Password reset failed'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result.message || 'Password reset successful'
      }
    };
  },

  // Logout - Clear local storage
  logout: async () => {
    await new Promise(r => setTimeout(r, 200));
    clearAuthData();
    return { data: { success: true } };
  }
};

// ============ USER API - Matches UserController ============
export const userAPI = {
  // GET /api/user/me - Returns ApiResponse<UserResponse>
  getProfile: async () => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/user/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Failed to get profile'
          }
        }
      };
    }

    const user = result.data;
    if (user) {
      localStorage.setItem('civic_user', JSON.stringify(user));
    }

    return { data: user };
  },

  // PUT /api/user/me - Returns ApiResponse<UserResponse>
  updateProfile: async (data) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/user/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        name: data.name,
        phone: data.phone || '',
        address: data.address || ''
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Profile update failed'
          }
        }
      };
    }

    const updatedUser = result.data;
    if (updatedUser) {
      localStorage.setItem('civic_user', JSON.stringify(updatedUser));
    }

    return { data: updatedUser };
  },

  // PUT /api/user/me/password - Returns ApiResponse<String>
  changePassword: async (data) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/user/me/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Password change failed'
          }
        }
      };
    }

    return {
      data: {
        success: true,
        message: result.message || 'Password changed successfully'
      }
    };
  },

  // POST /api/user/profile-image - Returns UserResponse
  uploadProfileImage: async (file) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/user/profile-image`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Image upload failed'
          }
        }
      };
    }

    if (result) {
      localStorage.setItem('civic_user', JSON.stringify(result));
    }

    return { data: result };
  },

  // DELETE /api/user/me/profile-image - Returns ApiResponse<UserResponse>
  removeProfileImage: async () => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/user/me/profile-image`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();

    if (!response.ok) {
      throw {
        response: {
          data: {
            message: result.message || 'Failed to remove profile image'
          }
        }
      };
    }

    const updatedUser = result.data;
    if (updatedUser) {
      localStorage.setItem('civic_user', JSON.stringify(updatedUser));
    }

    return { data: updatedUser };
  }
};

// ============ COMPLAINTS API ============
export const complaintAPI = {
  // GET /api/complaints
  getAll: async () => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  },

  // GET /api/complaints/my
  getMyComplaints: async () => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints/my`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  },

  // GET /api/complaints/{id}
  getById: async (id) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  },

  // POST /api/complaints
  create: async (complaintData) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: complaintData.title,
        description: complaintData.description,
        location: complaintData.location,
        category: complaintData.category
      })
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  },

  // PUT /api/complaints/{id}
  update: async (id, complaintData) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(complaintData)
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  },

  // DELETE /api/complaints/{id}
  delete: async (id) => {
    const token = getToken();
    if (!token) {
      throw { response: { data: { message: 'Not authenticated' } } };
    }

    const response = await fetch(`${API_BASE_URL}/complaints/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const result = await response.json();
    if (!response.ok) throw result;
    return { data: result.data || result };
  }
};

// Export all APIs as default
export default {
  authAPI,
  userAPI,
  complaintAPI
};