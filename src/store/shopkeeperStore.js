import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { shopkeeperService } from '../api/services';
import { toast } from 'react-toastify';

// Shopkeeper store for managing shopkeeper data and KYC status
const shopkeeperStore = create(
  persist(
    (set, get) => ({
      // All shopkeepers in the system
      shopkeepers: [],
      loading: false,
      error: null,
      
      // Fetch all shopkeepers from backend
      fetchShopkeepers: async () => {
        set({ loading: true, error: null })
        try {
          const shopkeepers = await shopkeeperService.getShopkeepers()
          set({ 
            shopkeepers: shopkeepers.map(s => ({
              id: s._id || s.id,
              shopkeeperId: s.shopkeeperId || `SK${String(s._id).slice(-6)}`,
              shopName: s.shopName || s.name,
              fullName: s.fullName || s.owner,
              mobileNumber: s.mobileNumber || s.phone,
              email: s.email,
              gstNumber: s.gstNumber,
              password: s.password,
              ownerPhoto: s.ownerPhoto,
              shopImage: s.shopImage,
              creditLimit: s.creditLimit || 0,
              availableCredit: s.availableCredit || s.creditLimit || 0,
              activeLoans: s.activeLoans || 0,
              totalLoans: s.totalLoans || 0,
              kycStatus: s.kycStatus || 'pending',
              status: s.status || 'active',
              registrationDate: s.registrationDate || s.createdAt?.split('T')[0],
              createdAt: s.createdAt,
              verifiedBy: s.verifiedBy,
              verifiedDate: s.verifiedDate,
              rejectedDate: s.rejectedDate,
              updatedAt: s.updatedAt,
            })),
            loading: false 
          })
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to fetch shopkeepers'
          set({ loading: false, error: message })
          toast.error(message)
          return false
        }
      },
      
      // Add a new shopkeeper
      addShopkeeper: async (shopkeeperData) => {
        try {
          // Map frontend field names to backend field names
          const backendData = {
            name: shopkeeperData.shopName,
            owner: shopkeeperData.fullName,
            email: shopkeeperData.email,
            phone: shopkeeperData.mobileNumber,
            gstNumber: shopkeeperData.gstNumber,
            ownerPhoto: shopkeeperData.ownerPhoto,
            shopImage: shopkeeperData.shopImage,
            kycStatus: shopkeeperData.kycStatus || 'pending',
            creditLimit: shopkeeperData.creditLimit || 0,
            availableCredit: shopkeeperData.availableCredit || shopkeeperData.creditLimit || 0,
            status: shopkeeperData.status || 'active',
          }
          
          const newShopkeeper = await shopkeeperService.createShopkeeper(backendData)
          const normalized = {
            id: newShopkeeper._id || newShopkeeper.id,
            shopkeeperId: newShopkeeper.shopkeeperId || `SK${String(newShopkeeper._id).slice(-6)}`,
            shopName: newShopkeeper.shopName || newShopkeeper.name,
            fullName: newShopkeeper.fullName || newShopkeeper.owner,
            mobileNumber: newShopkeeper.mobileNumber || newShopkeeper.phone,
            email: newShopkeeper.email,
            gstNumber: newShopkeeper.gstNumber,
            password: newShopkeeper.password,
            ownerPhoto: newShopkeeper.ownerPhoto,
            shopImage: newShopkeeper.shopImage,
            creditLimit: newShopkeeper.creditLimit || 0,
            availableCredit: newShopkeeper.availableCredit || newShopkeeper.creditLimit || 0,
            activeLoans: newShopkeeper.activeLoans || 0,
            totalLoans: newShopkeeper.totalLoans || 0,
            kycStatus: newShopkeeper.kycStatus || 'pending',
            status: newShopkeeper.status || 'active',
            registrationDate: newShopkeeper.registrationDate || newShopkeeper.createdAt?.split('T')[0],
            createdAt: newShopkeeper.createdAt,
          }

          set((state) => ({
            shopkeepers: [...state.shopkeepers, normalized],
          }))

          toast.success('Shopkeeper added successfully')
          return normalized
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to add shopkeeper'
          toast.error(message)
          throw error
        }
      },

      // Update shopkeeper KYC status
      updateShopkeeperKYC: async (shopkeeperId, kycStatus, verifiedBy = 'admin') => {
        try {
          const shopkeeper = get().shopkeepers.find(s => s.id === shopkeeperId)
          if (!shopkeeper) {
            toast.error('Shopkeeper not found')
            return false
          }

          const updatedData = {
            kycStatus,
            verifiedBy,
            verifiedDate: kycStatus === 'verified' ? new Date().toISOString().split('T')[0] : null,
            rejectedDate: kycStatus === 'rejected' ? new Date().toISOString().split('T')[0] : null,
          }

          await shopkeeperService.updateShopkeeper(shopkeeperId, updatedData)

          const updatedShopkeeper = {
            ...shopkeeper,
            ...updatedData,
            updatedAt: new Date().toISOString(),
          }

          set((state) => ({
            shopkeepers: state.shopkeepers.map(s => s.id === shopkeeperId ? updatedShopkeeper : s),
          }))

          toast.success(`KYC ${kycStatus === 'verified' ? 'approved' : 'rejected'} successfully`)
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to update KYC status'
          toast.error(message)
          return false
        }
      },

      // Get shopkeeper by ID
      getShopkeeperById: (shopkeeperId) => {
        return get().shopkeepers.find(s => s.id === shopkeeperId);
      },

      // Get shopkeepers by KYC status
      getShopkeepersByKYCStatus: (status) => {
        return get().shopkeepers.filter(s => s.kycStatus === status);
      },

      // Get statistics
      getStatistics: () => {
        const shopkeepers = get().shopkeepers;
        return {
          totalShopkeepers: shopkeepers.length,
          pendingKYC: shopkeepers.filter(s => s.kycStatus === 'pending').length,
          verifiedKYC: shopkeepers.filter(s => s.kycStatus === 'verified').length,
          rejectedKYC: shopkeepers.filter(s => s.kycStatus === 'rejected').length,
        };
      },

      // Delete shopkeeper
      deleteShopkeeper: async (shopkeeperId) => {
        try {
          await shopkeeperService.deleteShopkeeper(shopkeeperId)
          set((state) => ({
            shopkeepers: state.shopkeepers.filter(s => s.id !== shopkeeperId),
          }))
          toast.success('Shopkeeper deleted successfully')
          return true
        } catch (error) {
          const message = error.response?.data?.message || 'Failed to delete shopkeeper'
          toast.error(message)
          return false
        }
      },

      // Clear all shopkeepers (for testing)
      clearAllShopkeepers: () => {
        set({ shopkeepers: [] });
      },
    }),
    {
      name: 'shopkeeper-store',
      partialize: (state) => ({
        shopkeepers: state.shopkeepers,
      }),
    }
  )
);

export default shopkeeperStore;
