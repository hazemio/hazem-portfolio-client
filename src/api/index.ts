import axios from 'axios';

// Create a configured Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// CSRF Protection
let csrfToken: string | null = null;

export const setCsrfToken = (token: string) => {
  csrfToken = token;
};

export const clearCsrfToken = () => {
  csrfToken = null;
};

// Request Interceptor: Attach CSRF Token & Auth Header
api.interceptors.request.use((config) => {
  if (
    csrfToken &&
    ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() || '')
  ) {
    config.headers['x-csrf-token'] = csrfToken;
  }
  // Attach token if on client or admin route
  const isClientPath = window.location.pathname.startsWith('/client');
  const token = isClientPath
    ? localStorage.getItem('customer_token') || localStorage.getItem('portfolio_token')
    : localStorage.getItem('portfolio_token') || localStorage.getItem('customer_token');

  if (token && !config.headers['Authorization']) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Extract CSRF Token & Handle 401
api.interceptors.response.use(
  (response) => {
    const headerToken = response.headers['x-csrf-token'];
    if (headerToken) {
      csrfToken = headerToken;
    }
    return response;
  },
  (err) => {
    if (err.response?.status === 401) {
      clearCsrfToken();
      if (
        window.location.pathname.startsWith('/tech/mode1/dash/hg/admin') &&
        window.location.pathname !== '/tech/mode1/dash/hg/admin/login'
      ) {
        window.location.href = '/tech/mode1/dash/hg/admin/login';
      }
    }
    if (err.response?.status === 403) {
      clearCsrfToken();
    }
    return Promise.reject(err);
  },
);

// ─── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
};

// ─── Profile ───────────────────────────────────────────────────────────────────
export const profileApi = {
  get: () => api.get('/profile'),
  update: (data: Record<string, unknown>) => api.patch('/profile', data),
  uploadImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post('/profile/upload-image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadHeroImage: (file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post('/profile/upload-hero-image', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadFootballVideo: (file: File) => {
    const fd = new FormData();
    fd.append('video', file);
    return api.post('/profile/upload-football-video', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteFootballVideo: () => api.delete('/profile/football-video'),
};

// ─── Projects ──────────────────────────────────────────────────────────────────
export const projectsApi = {
  getAll: () => api.get('/projects'),
  getOne: (id: string) => api.get(`/projects/${id}`),
  create: (data: Record<string, unknown>) => api.post('/projects', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/projects/${id}`, data),
  delete: (id: string) => api.delete(`/projects/${id}`),

  uploadImage: (projectId: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/projects/upload-image/${projectId}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },

  // Gallery methods
  getGalleryImages: (projectId: string) =>
    api.get(`/projects/${projectId}/images`),

  uploadGalleryImages: (projectId: string, files: File[]) => {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    return api.post(`/projects/${projectId}/images/upload`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  addGalleryImage: (projectId: string, data: { imageUrl: string; imageId?: string; alt?: string; order?: number }) =>
    api.post(`/projects/${projectId}/images`, data),

  updateGalleryImage: (projectId: string, imageId: string, data: { alt?: string; order?: number }) =>
    api.patch(`/projects/${projectId}/images/${imageId}`, data),

  reorderGalleryImages: (projectId: string, imageIds: string[]) =>
    api.patch(`/projects/${projectId}/images/reorder`, { imageIds }),

  deleteGalleryImage: (projectId: string, imageId: string) =>
    api.delete(`/projects/${projectId}/images/${imageId}`),
};

// ─── Certificates ──────────────────────────────────────────────────────────────
export const certificatesApi = {
  getAll: () => api.get('/certificates'),
  getOne: (id: string) => api.get(`/certificates/${id}`),
  create: (data: Record<string, unknown>) => api.post('/certificates', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/certificates/${id}`, data),
  delete: (id: string) => api.delete(`/certificates/${id}`),

  uploadImage: (certId: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/certificates/upload-image/${certId}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
};

// ─── Social Links ──────────────────────────────────────────────────────────────
export const socialLinksApi = {
  getAll: () => api.get('/social-links'),
  create: (data: Record<string, unknown>) => api.post('/social-links', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/social-links/${id}`, data),
  delete: (id: string) => api.delete(`/social-links/${id}`),
};

// ─── Messages ──────────────────────────────────────────────────────────────────
export const messagesApi = {
  send: (data: Record<string, unknown>) => api.post('/messages', data),
  getAll: () => api.get('/messages'),
  getOne: (id: string) => api.get(`/messages/${id}`),
  markRead: (id: string) => api.patch(`/messages/${id}/read`),
  delete: (id: string) => api.delete(`/messages/${id}`),
  unreadCount: () => api.get('/messages/unread-count'),
};

// ─── Skills ────────────────────────────────────────────────────────────────────
export const skillsApi = {
  getAll: (all?: boolean) => api.get(`/skills${all ? '?all=true' : ''}`),
  getAdminAll: () => api.get('/skills/admin/all'),
  getOne: (id: string) => api.get(`/skills/${id}`),
  create: (data: Record<string, unknown>) => api.post('/skills', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/skills/${id}`, data),
  delete: (id: string) => api.delete(`/skills/${id}`),
};

// ─── Services ──────────────────────────────────────────────────────────────────
export const servicesApi = {
  getAll: (all?: boolean) => api.get(`/services${all ? '?all=true' : ''}`),
  getAdminAll: () => api.get('/services/admin/all'),
  getOne: (id: string) => api.get(`/services/${id}`),
  create: (data: Record<string, unknown>) => api.post('/services', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.patch(`/services/${id}`, data),
  delete: (id: string) => api.delete(`/services/${id}`),
};

// ─── Experience ────────────────────────────────────────────────────────────────
export const experienceApi = {
  getAll: () => api.get('/experience'),
  getOne: (id: string) => api.get(`/experience/${id}`),
  create: (data: any) => api.post('/experience', data),
  update: (id: string, data: any) => api.patch(`/experience/${id}`, data),
  delete: (id: string) => api.delete(`/experience/${id}`),
  uploadImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/experience/upload-image/${id}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
};

// ─── Education ─────────────────────────────────────────────────────────────────
export const educationApi = {
  getAll: () => api.get('/education'),
  getOne: (id: string) => api.get(`/education/${id}`),
  create: (data: any) => api.post('/education', data),
  update: (id: string, data: any) => api.patch(`/education/${id}`, data),
  delete: (id: string) => api.delete(`/education/${id}`),
  uploadImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/education/upload-image/${id}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
};

// ─── LinkedIn ──────────────────────────────────────────────────────────────────
export const linkedinApi = {
  // Existing methods preserved
  getPosts: () => api.get('/linkedin/posts'),
  getAdminPosts: () => api.get('/linkedin/admin/posts'),
  getStatus: () => api.get('/linkedin/status'),
  getAuthUrl: () => api.get('/linkedin/auth'),
  sync: () => api.post('/linkedin/sync'),
  disconnect: () => api.post('/linkedin/disconnect'),
  updatePost: (id: string, data: any) =>
    api.patch(`/linkedin/posts/${id}`, data),
  deletePost: (id: string) => api.delete(`/linkedin/posts/${id}`),

  // Manual CRUD methods
  getLinkedInPosts: () => api.get('/linkedin/posts'),
  getPostById: (id: string) => api.get(`/linkedin/posts/${id}`),
  createLinkedInPost: (data: FormData | Record<string, any>) => {
    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      return api.post('/linkedin/posts', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.post('/linkedin/posts', data);
  },
  updateLinkedInPost: (id: string, data: FormData | Record<string, any>) => {
    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      return api.patch(`/linkedin/posts/${id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return api.patch(`/linkedin/posts/${id}`, data);
  },
  deleteLinkedInPost: (id: string) => api.delete(`/linkedin/posts/${id}`),
  uploadLinkedInPostImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/linkedin/posts/upload-image/${id}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
  uploadImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post<{ imageUrl: string; imageId: string }>(
      `/linkedin/posts/upload-image/${id}`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
};

// ─── Customer Auth ─────────────────────────────────────────────────────────────
export const customerAuthApi = {
  register: (data: { name: string; email: string; password: string; phone?: string; company?: string }) =>
    api.post('/customer-auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/customer-auth/login', data),
  logout: () => api.post('/customer-auth/logout'),
  me: () => api.get('/customer-auth/me'),
  updateProfile: (data: { name?: string; phone?: string; company?: string; avatarUrl?: string }) =>
    api.patch('/customer-auth/profile', data),
};

// ─── Client Projects & Requests ───────────────────────────────────────────────
// ─── Client Projects & Requests ───────────────────────────────────────────────
export const clientProjectsApi = {
  // Public / client request
  submitRequest: (data: {
    serviceId?: string;
    serviceTitle?: string;
    customerName: string;
    customerEmail: string;
    customerPhone?: string;
    customerCompany?: string;
    description: string;
    budget?: string;
    preferredDeadline?: string;
    attachments?: string[];
  }) =>
    api.post('/service-requests', data),


  // Customer workspace
  getMyProjects: async () => {
    const res = await api.get('/client/projects');
    return res.data;
  },

  getMyProject: async (id: string) => {
    const res = await api.get(`/client/projects/${id}`);
    return res.data;
  },


  // Admin management
  getAllRequestsAdmin: async () => {
    const res = await api.get('/admin/service-requests');
    return res.data;
  },

  updateRequestStatusAdmin: async (id: string, status: string) => {
    const res = await api.patch(
      `/admin/service-requests/${id}/status`,
      { status }
    );

    return res.data;
  },


  getAllAdmin: async (params?: {
    status?: string;
    search?: string;
  }) => {
    const res = await api.get('/admin/client-projects', {
      params,
    });

    return res.data;
  },


  getAdminOne: async (id: string) => {
    const res = await api.get(`/admin/client-projects/${id}`);

    return res.data;
  },


  createAdmin: async (data: any) => {
    const res = await api.post('/admin/client-projects', data);

    return res.data;
  },


  updateAdmin: async (id: string, data: any) => {
    const res = await api.patch(
      `/admin/client-projects/${id}`,
      data
    );

    return res.data;
  },


  // Milestones
  addMilestone: async (
    projectId: string,
    data: any
  ) => {
    const res = await api.post(
      `/admin/client-projects/${projectId}/milestones`,
      data
    );

    return res.data;
  },


  updateMilestone: async (
    milestoneId: string,
    data: any
  ) => {
    const res = await api.patch(
      `/admin/milestones/${milestoneId}`,
      data
    );

    return res.data;
  },


  deleteMilestone: async (
    milestoneId: string
  ) => {
    const res = await api.delete(
      `/admin/milestones/${milestoneId}`
    );

    return res.data;
  },


  // Customers
  getCustomersAdmin: async () => {
    const res = await api.get('/admin/customers');

    return res.data;
  },
};

// ─── Project Chat ─────────────────────────────────────────────────────────────
export const chatApi = {
  getMessages: (projectId: string, since?: string) =>
    api.get(`/chat/${projectId}/messages${since ? `?since=${encodeURIComponent(since)}` : ''}`),
  sendMessage: (projectId: string, data: { message: string; messageType?: string; fileUrl?: string; fileName?: string; fileSize?: number }) =>
    api.post(`/chat/${projectId}/messages`, data),
  markAsRead: (projectId: string) => api.patch(`/chat/${projectId}/read`),
  uploadAttachment: (projectId: string, file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<{ url: string; publicId: string; fileName: string; fileSize: number }>(
      `/chat/${projectId}/upload`,
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
};

// ─── Payments & Methods ───────────────────────────────────────────────────────
export const paymentsApi = {
  getActiveMethods: () => api.get('/payments/methods'),
  submitPayment: (data: {
    projectId: string;
    paymentMethodId?: string;
    amount: number;
    currency?: string;
    receiptUrl?: string;
    receiptId?: string;
    transactionReference?: string;
    senderAccount?: string;
    notes?: string;
  }) => api.post('/payments', data),
  uploadReceipt: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post<{ url: string; publicId: string }>(
      '/payments/upload-receipt',
      fd,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  },
  // Admin
  getAllAdmin: (status?: string) =>
    api.get(`/admin/payments${status ? `?status=${status}` : ''}`),
  verifyPayment: (id: string, notes?: string) =>
    api.patch(`/admin/payments/${id}/verify`, { notes }),
  rejectPayment: (id: string, reason: string) =>
    api.patch(`/admin/payments/${id}/reject`, { reason }),
  getMethodsAdmin: () => api.get('/admin/payment-methods'),
  createMethod: (data: any) => api.post('/admin/payment-methods', data),
  updateMethod: (id: string, data: any) =>
    api.patch(`/admin/payment-methods/${id}`, data),
  deleteMethod: (id: string) => api.delete(`/admin/payment-methods/${id}`),
};

// ─── Deliveries ───────────────────────────────────────────────────────────────
export const deliveriesApi = {
  initiateDelivery: (
    projectId: string,
    data: {
      title?: string;
      message: string;
      liveUrl?: string;
      repoUrl?: string;
      files?: string[];
      finalPrice: number;
    },
  ) => api.post(`/admin/client-projects/${projectId}/deliver`, data),
  acceptDelivery: (deliveryId: string) =>
    api.post(`/client/deliveries/${deliveryId}/accept`),
  requestRevision: (deliveryId: string, notes: string) =>
    api.post(`/client/deliveries/${deliveryId}/request-revision`, { notes }),
};

export const {
  getLinkedInPosts,
  createLinkedInPost,
  updateLinkedInPost,
  deleteLinkedInPost,
  uploadLinkedInPostImage,
} = linkedinApi;

// ─── Ramadan Seasonal Experience ──────────────────────────────────────────────
export const ramadanApi = {
  getPublic: () => api.get('/ramadan/public'),
  getSettings: () => api.get('/ramadan/settings'),
  updateSettings: (data: Record<string, unknown>) =>
    api.patch('/ramadan/settings', data),
  uploadNasheed: (file: File) => {
    const fd = new FormData();
    fd.append('audio', file);
    return api.post('/ramadan/settings/upload-nasheed', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Verses
  getVerses: (all = false) => api.get(`/ramadan/verses${all ? '?all=true' : ''}`),
  createVerse: (data: Record<string, unknown>) => api.post('/ramadan/verses', data),
  updateVerse: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/verses/${id}`, data),
  deleteVerse: (id: string) => api.delete(`/ramadan/verses/${id}`),
  uploadVerseImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post(`/ramadan/verses/${id}/upload-image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadVerseAudio: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('audio', file);
    return api.post(`/ramadan/verses/${id}/upload-audio`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Hadiths
  getHadiths: (all = false) => api.get(`/ramadan/hadiths${all ? '?all=true' : ''}`),
  createHadith: (data: Record<string, unknown>) => api.post('/ramadan/hadiths', data),
  updateHadith: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/hadiths/${id}`, data),
  deleteHadith: (id: string) => api.delete(`/ramadan/hadiths/${id}`),

  // Duas
  getDuas: (all = false) => api.get(`/ramadan/duas${all ? '?all=true' : ''}`),
  createDua: (data: Record<string, unknown>) => api.post('/ramadan/duas', data),
  updateDua: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/duas/${id}`, data),
  deleteDua: (id: string) => api.delete(`/ramadan/duas/${id}`),

  // Quotes
  getQuotes: (all = false) => api.get(`/ramadan/quotes${all ? '?all=true' : ''}`),
  createQuote: (data: Record<string, unknown>) => api.post('/ramadan/quotes', data),
  updateQuote: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/quotes/${id}`, data),
  deleteQuote: (id: string) => api.delete(`/ramadan/quotes/${id}`),

  // Videos
  getVideos: (all = false, category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (all) params.set('all', 'true');
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    const qs = params.toString();
    return api.get(`/ramadan/videos${qs ? `?${qs}` : ''}`);
  },
  createVideo: (data: Record<string, unknown>) => api.post('/ramadan/videos', data),
  updateVideo: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/videos/${id}`, data),
  deleteVideo: (id: string) => api.delete(`/ramadan/videos/${id}`),
  reorderVideos: (ids: string[]) => api.patch('/ramadan/videos/reorder', { ids }),
  uploadVideoFile: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('video', file);
    return api.post(`/ramadan/videos/${id}/upload-video`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  uploadVideoThumbnail: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post(`/ramadan/videos/${id}/upload-thumbnail`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Gallery
  getGallery: (all = false, category?: string) => {
    const params = new URLSearchParams();
    if (all) params.set('all', 'true');
    if (category) params.set('category', category);
    const qs = params.toString();
    return api.get(`/ramadan/gallery${qs ? `?${qs}` : ''}`);
  },
  createGalleryItem: (data: Record<string, unknown>) =>
    api.post('/ramadan/gallery', data),
  updateGalleryItem: (id: string, data: Record<string, unknown>) =>
    api.patch(`/ramadan/gallery/${id}`, data),
  deleteGalleryItem: (id: string) => api.delete(`/ramadan/gallery/${id}`),
  reorderGallery: (ids: string[]) => api.patch('/ramadan/gallery/reorder', { ids }),
  uploadGalleryImage: (id: string, file: File) => {
    const fd = new FormData();
    fd.append('image', file);
    return api.post(`/ramadan/gallery/${id}/upload-image`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
