import apiClient from './client'

// ==================== AUTH SERVICES ====================
export const authService = {
  login: async (credentials) => {
    const response = await apiClient.post('/auth/login', credentials)
    return response.data
  },

  refresh: async (refreshToken) => {
    const response = await apiClient.post('/auth/refresh', { refreshToken })
    return response.data
  },

  seed: async () => {
    const response = await apiClient.post('/auth/seed')
    return response.data
  },
}

// ==================== LOAN SERVICES ====================
export const loanService = {
  // Get all loans with optional status filter
  getLoans: async (status = null) => {
    const params = status ? { status } : {}
    const response = await apiClient.get('/loans', { params })
    return response.data
  },

  // Get single loan by ID
  getLoanById: async (loanId) => {
    const response = await apiClient.get(`/loans/${loanId}`)
    return response.data
  },

  // Create new loan application
  createLoan: async (loanData) => {
    const response = await apiClient.post('/loans', loanData)
    return response.data
  },

  // Update loan status
  updateLoanStatus: async (loanId, statusData) => {
    const response = await apiClient.patch(`/loans/${loanId}/status`, statusData)
    return response.data
  },

  // Add payment to loan
  addPayment: async (loanId, paymentData) => {
    const response = await apiClient.post(`/loans/${loanId}/payments`, paymentData)
    return response.data
  },

  // Apply penalty to loan
  applyPenalty: async (loanId, penaltyData) => {
    const response = await apiClient.post(`/loans/${loanId}/penalties`, penaltyData)
    return response.data
  },

  // Update next due date
  updateDueDate: async (loanId, nextDueDate) => {
    const response = await apiClient.patch(`/loans/${loanId}/due-date`, { nextDueDate })
    return response.data
  },

  // Update KYC status
  updateKYC: async (loanId, kycData) => {
    const response = await apiClient.patch(`/loans/${loanId}/kyc`, kycData)
    return response.data
  },

  // Delete loan
  deleteLoan: async (loanId) => {
    const response = await apiClient.delete(`/loans/${loanId}`)
    return response.data
  },
}

// ==================== USER SERVICES ====================
export const userService = {
  // Get all users
  getUsers: async () => {
    const response = await apiClient.get('/users')
    return response.data
  },

  // Create new user
  createUser: async (userData) => {
    const response = await apiClient.post('/users', userData)
    return response.data
  },

  // Update user
  updateUser: async (userId, userData) => {
    const response = await apiClient.patch(`/users/${userId}`, userData)
    return response.data
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await apiClient.delete(`/users/${userId}`)
    return response.data
  },
}

// ==================== SHOPKEEPER SERVICES ====================
export const shopkeeperService = {
  // Get all shopkeepers
  getShopkeepers: async () => {
    const response = await apiClient.get('/shopkeepers')
    return response.data
  },

  // Create new shopkeeper
  createShopkeeper: async (shopkeeperData) => {
    const response = await apiClient.post('/shopkeepers', shopkeeperData)
    return response.data
  },

  // Update shopkeeper
  updateShopkeeper: async (shopkeeperId, shopkeeperData) => {
    const response = await apiClient.patch(`/shopkeepers/${shopkeeperId}`, shopkeeperData)
    return response.data
  },

  // Delete shopkeeper
  deleteShopkeeper: async (shopkeeperId) => {
    const response = await apiClient.delete(`/shopkeepers/${shopkeeperId}`)
    return response.data
  },
}

// ==================== NOTIFICATION SERVICES ====================
export const notificationService = {
  // Get notifications for current user
  getNotifications: async (roleOnly = false) => {
    const params = roleOnly ? { roleOnly: 'true' } : {}
    const response = await apiClient.get('/notifications', { params })
    return response.data
  },

  // Mark notification as read
  markAsRead: async (notificationId) => {
    const response = await apiClient.patch(`/notifications/${notificationId}/read`)
    return response.data
  },

  // Create notification (admin only)
  createNotification: async (notificationData) => {
    const response = await apiClient.post('/notifications', notificationData)
    return response.data
  },
}

// ==================== TICKET SERVICES ====================
export const ticketService = {
  // Get all tickets
  getTickets: async () => {
    const response = await apiClient.get('/tickets')
    return response.data
  },

  // Create new ticket
  createTicket: async (ticketData) => {
    const response = await apiClient.post('/tickets', ticketData)
    return response.data
  },

  // Update ticket
  updateTicket: async (ticketId, ticketData) => {
    const response = await apiClient.patch(`/tickets/${ticketId}`, ticketData)
    return response.data
  },

  // Delete ticket
  deleteTicket: async (ticketId) => {
    const response = await apiClient.delete(`/tickets/${ticketId}`)
    return response.data
  },
}

// ==================== HEALTH CHECK ====================
export const healthService = {
  check: async () => {
    const response = await apiClient.get('/health')
    return response.data
  },
}

export default {
  auth: authService,
  loan: loanService,
  user: userService,
  shopkeeper: shopkeeperService,
  notification: notificationService,
  ticket: ticketService,
  health: healthService,
}
