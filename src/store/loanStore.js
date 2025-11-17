import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { toast } from 'react-toastify'
import notificationStore from './notificationStore'
import apiClient from '../api/client'

const STATUS_MAP = {
  pending: 'Pending',
  verified: 'Verified',
  approved: 'Approved',
  active: 'Active',
  overdue: 'Overdue',
  paid: 'Paid',
  rejected: 'Rejected',
}

const normalizeStatus = (status = 'Pending') => {
  const normalized = STATUS_MAP[status.toLowerCase()]
  return normalized || status
}

const formatAddress = (address) => {
  if (!address) return ''
  const parts = [
    address.houseNo,
    address.galiNo,
    address.colony,
    address.area,
    address.city,
    address.state,
    address.pincode,
  ].filter(Boolean)
  return parts.join(', ')
}

const normalizeLoan = (loan) => {
  if (!loan) return loan
  const normalizedStatus = normalizeStatus(loan.status)
  const id = (loan._id || loan.id || loan.loanId || Date.now()).toString()
  const payments = (loan.payments || []).map((payment, index) => ({
    ...payment,
    id: payment._id?.toString() || payment.id || `PAY${Date.now()}${index}`,
    emiNumber: payment.emiNumber || index + 1,
    loanId: id,
  }))

  return {
    ...loan,
    id,
    _id: id,
    status: normalizedStatus,
    clientMobile: loan.clientMobile || loan.clientPhone || loan.mobile,
    mobile: loan.mobile || loan.clientMobile || loan.clientPhone,
    address: loan.address || formatAddress(loan.clientAddress),
    payments,
    penalties: loan.penalties || [],
    emisPaid: loan.emisPaid || payments.length,
    emisRemaining:
      loan.emisRemaining !== undefined
        ? loan.emisRemaining
        : Math.max((loan.tenure || 0) - (loan.emisPaid || payments.length || 0), 0),
    loanId: loan.loanId || `LN${id.slice(-6)}`,
    appliedDate: loan.appliedDate || loan.createdAt?.split('T')[0],
  }
}

const categorizeLoans = (loans) => {
  const byStatus = (status) =>
    loans.filter((loan) => loan.status.toLowerCase() === status.toLowerCase())

  return {
    loans,
    pendingLoans: byStatus('Pending'),
    verifiedLoans: byStatus('Verified'),
    approvedLoans: byStatus('Approved'),
    activeLoans: loans.filter((loan) =>
      ['Active', 'Overdue'].includes(loan.status)
    ),
    completedLoans: byStatus('Paid'),
  }
}

const derivePayments = (loans) =>
  loans.flatMap((loan) => loan.payments?.map((payment) => ({
    ...payment,
    loanDbId: loan.id,
    loanLoanId: loan.loanId,
    clientName: loan.clientName,
  })) || [])

const initialState = {
  loans: [],
  pendingLoans: [],
  verifiedLoans: [],
  approvedLoans: [],
  activeLoans: [],
  completedLoans: [],
  payments: [],
  loading: false,
  error: null,
}

const loanStore = create(
  persist(
    (set, get) => ({
      ...initialState,

      fetchLoans: async () => {
        set({ loading: true, error: null })
        try {
          const response = await apiClient.get('/loans')
          const normalized = response.data.map(normalizeLoan)
          set({
            ...categorizeLoans(normalized),
            payments: derivePayments(normalized),
            loading: false,
            error: null,
          })
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to load loans'
          set({ loading: false, error: message })
          toast.error(message)
          return false
        }
      },

      addLoanApplication: async (loanData) => {
        try {
          const response = await apiClient.post('/loans', loanData)
          const newLoan = normalizeLoan(response.data)
          set((state) => {
            const loans = [...state.loans.filter((loan) => loan.id !== newLoan.id), newLoan]
            return {
              ...categorizeLoans(loans),
              payments: derivePayments(loans),
            }
          })

          notificationStore.getState().addNotification({
            type: 'new_loan_application',
            title: 'New Loan Application',
            message: `New loan application from ${loanData.clientName} (${newLoan.loanId}) - Amount: ₹${loanData.loanAmount?.toLocaleString()}`,
            severity: 'medium',
            loanId: newLoan.loanId,
            clientName: loanData.clientName,
            loanAmount: loanData.loanAmount,
            targetRole: 'verifier',
          })

          return newLoan
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to submit loan application'
          toast.error(message)
          throw error
        }
      },

      updateLoanStatus: async (loanId, newStatus, updatedBy = 'admin', extraPayload = {}) => {
        try {
          const payload = {
            status: newStatus,
            ...extraPayload,
          }
          await apiClient.patch(`/loans/${loanId}/status`, payload)
          await get().fetchLoans()

          if (newStatus === 'Verified') {
            const loan = get().loans.find((l) => l.id === loanId)
            if (loan) {
              notificationStore.getState().addNotification({
                type: 'info',
                title: 'KYC Verification Required',
                message: `KYC verification needed for ${loan.clientName} (Loan ID: ${loan.loanId})`,
                severity: 'medium',
                loanId: loan.loanId,
                clientId: loan.clientMobile,
                targetRole: 'verifier',
              })
            }
          }

          if (newStatus === 'Approved') {
            const loan = get().loans.find((l) => l.id === loanId)
            if (loan) {
              notificationStore.getState().addNotification({
                type: 'success',
                title: 'Loan Approved',
                message: `Loan for ${loan.clientName} (${loan.loanId}) has been approved`,
                severity: 'medium',
                loanId: loan.loanId,
                clientId: loan.clientMobile,
                targetRole: 'collections',
              })
            }
          }

          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to update loan status'
          toast.error(message)
          return false
        }
      },

      approveLoan: (loanId) => get().updateLoanStatus(loanId, 'Approved'),

      rejectLoan: (loanId, reason = '') =>
        get().updateLoanStatus(loanId, 'Rejected', 'admin', { rejectionReason: reason }),

      collectPayment: async (loanId, paymentData) => {
        try {
          const loan = get().loans.find((l) => l.id === loanId)
          if (!loan) {
            toast.error('Loan not found')
            return false
          }

          const emiNumber = (loan.payments?.length || loan.emisPaid || 0) + 1
          const payload = {
            amount: paymentData.amount,
            paymentMode: paymentData.paymentMode,
            paymentDate: paymentData.paymentDate,
            paymentProof: paymentData.paymentProof,
            collectedBy: paymentData.collectedBy || 'collections',
            transactionId: paymentData.transactionId || '',
            emiNumber,
          }

          await apiClient.post(`/loans/${loanId}/payments`, payload)
          await get().fetchLoans()

          get().recordPayment({
            id: `PAY${Date.now()}`,
            loanId,
            amount: paymentData.amount,
            paymentMode: paymentData.paymentMode,
            date: paymentData.paymentDate,
            collectedBy: payload.collectedBy,
            transactionId: payload.transactionId,
            emiNumber,
            createdAt: new Date().toISOString(),
          })

          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to record payment'
          toast.error(message)
          return false
        }
      },

      getLoansByStatus: (status) => get().loans.filter((loan) => loan.status === status),

      getLoanById: (loanId) => get().loans.find((loan) => loan.id === loanId),

      initializeActiveLoans: async () => {
        const approvedLoans = get().approvedLoans
        if (!approvedLoans.length) return false

        try {
          await Promise.all(
            approvedLoans.map((loan) =>
              apiClient.patch(`/loans/${loan.id}/status`, { status: 'Active' })
            )
          )
          await get().fetchLoans()
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to activate approved loans'
          toast.error(message)
          return false
        }
      },

      clearAllLoans: () => {
        set({ ...initialState })
      },

      deleteLoan: async (loanId) => {
        try {
          await apiClient.delete(`/loans/${loanId}`)
          await get().fetchLoans()
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to delete loan'
          toast.error(message)
          return false
        }
      },

      updateCustomerKYC: async (loanId, kycStatus, verifiedBy = 'admin') => {
        try {
          await apiClient.patch(`/loans/${loanId}/kyc`, { kycStatus, verifiedBy })
          await get().fetchLoans()
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to update KYC status'
          toast.error(message)
          return false
        }
      },

      applyPenalty: async (loanId, penaltyAmount = 500, reason = 'EMI Overdue') => {
        try {
          await apiClient.post(`/loans/${loanId}/penalties`, {
            amount: penaltyAmount,
            reason,
          })
          await get().fetchLoans()
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to apply penalty'
          toast.error(message)
          return false
        }
      },

      checkAndApplyPenalties: async () => {
        const loans = get().loans.filter((loan) => loan.status === 'Active' && loan.nextDueDate)
        const currentDate = new Date()

        for (const loan of loans) {
          const dueDate = new Date(loan.nextDueDate)
          if (currentDate > dueDate) {
            const penaltyAlreadyApplied = loan.penalties?.some(
              (penalty) =>
                penalty.appliedDate === currentDate.toISOString().split('T')[0] &&
                penalty.reason === 'EMI Overdue'
            )

            if (!penaltyAlreadyApplied) {
              await get().applyPenalty(loan.id, 500, 'EMI Overdue')
            }
          }
        }
      },

      setNextDueDate: async (loanId, dueDate) => {
        try {
          await apiClient.patch(`/loans/${loanId}/due-date`, { nextDueDate: dueDate })
          await get().fetchLoans()
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to set next due date'
          toast.error(message)
          return false
        }
      },

      getStatistics: () => {
        const loans = get().loans
        return {
          totalLoans: loans.length,
          pendingLoans: loans.filter((loan) => loan.status === 'Pending').length,
          verifiedLoans: loans.filter((loan) => loan.status === 'Verified').length,
          approvedLoans: loans.filter((loan) => loan.status === 'Approved').length,
          activeLoans: loans.filter((loan) => loan.status === 'Active').length,
          overdueLoans: loans.filter((loan) => loan.status === 'Overdue').length,
          completedLoans: loans.filter((loan) => loan.status === 'Paid').length,
          rejectedLoans: loans.filter((loan) => loan.status === 'Rejected').length,
          totalPenalties: loans.reduce((sum, loan) => sum + (loan.totalPenalty || 0), 0),
        }
      },

      recordPayment: (paymentRecord) => {
        set((state) => ({
          payments: [...state.payments, paymentRecord],
        }))
      },

      getPayments: () => get().payments || [],

      generateCompletionReport: (loanId) => {
        const loan = get().loans.find((l) => l.id === loanId)
        if (!loan || loan.status !== 'Paid') return null

        const totalPaid = loan.payments?.reduce((sum, payment) => sum + payment.amount, 0) || 0
        const completionDate =
          loan.payments?.[loan.payments.length - 1]?.paymentDate ||
          new Date().toISOString().split('T')[0]

        return {
          loanId: loan.loanId,
          clientName: loan.clientName,
          clientPhone: loan.clientMobile,
          loanAmount: loan.loanAmount,
          interestRate: loan.interestRate,
          tenure: loan.tenure,
          appliedDate: loan.appliedDate,
          approvedDate: loan.approvedDate,
          completionDate,
          totalPaid,
          totalEMIs: loan.payments?.length || 0,
          status: 'Completed',
          generatedAt: new Date().toISOString(),
        }
      },

      getCompletionReports: () => get().completedLoans.map((loan) => get().generateCompletionReport(loan.id)).filter(Boolean),
    }),
    {
      name: 'loan-store',
      partialize: (state) => ({
        loans: state.loans,
        pendingLoans: state.pendingLoans,
        verifiedLoans: state.verifiedLoans,
        approvedLoans: state.approvedLoans,
        activeLoans: state.activeLoans,
        completedLoans: state.completedLoans,
        payments: state.payments,
      }),
    }
  )
)

export default loanStore
