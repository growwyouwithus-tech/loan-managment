import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Table from '../../components/ui/Table'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import Modal from '../../components/ui/Modal'
import { Eye, CreditCard, Calendar, DollarSign, Trash2, User, Users, Package, Building, FileText, Search } from 'lucide-react'
import loanStore from '../../store/loanStore'
import { toast } from 'react-toastify'

export default function LoanTracking() {
  // Get all loans from store
  const { loans: allLoans = [], deleteLoan } = loanStore();
  const [loans, setLoans] = useState([]);
  const [filteredLoans, setFilteredLoans] = useState([]);
  const [selectedLoan, setSelectedLoan] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Sync with store data
  useEffect(() => {
    if (Array.isArray(allLoans)) {
      // Filter loans to only show those submitted by the current shopkeeper
      // For now, we'll show all loans. In a real app, you'd filter by shopkeeper ID
      const shopkeeperLoans = allLoans.map(loan => ({
        ...loan,
        // Ensure all required fields have default values
        loanId: loan.loanId || `LN${String(loan.id).slice(-6)}`,
        clientName: loan.clientName || 'N/A',
        productName: loan.productName || 'N/A',
        loanAmount: loan.loanAmount || loan.price || 0,
        emiAmount: loan.emiAmount || loan.emi || 0,
        status: loan.status || 'Pending',
        appliedDate: loan.appliedDate || new Date().toISOString().split('T')[0]
      }));
      setLoans(shopkeeperLoans);
      setFilteredLoans(shopkeeperLoans);
    }
  }, [allLoans]);

  // Search functionality
  useEffect(() => {
    if (!searchTerm) {
      setFilteredLoans(loans);
    } else {
      const filtered = loans.filter(loan => 
        loan.loanId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loan.clientPhone?.includes(searchTerm) ||
        loan.appliedDate?.includes(searchTerm)
      );
      setFilteredLoans(filtered);
    }
  }, [searchTerm, loans]);

  const handleDeleteLoan = (loanId) => {
    if (window.confirm('Are you sure you want to delete this loan application?')) {
      const success = deleteLoan(loanId);
      if (success) {
        toast.success('Loan application deleted successfully!');
      } else {
        toast.error('Failed to delete loan application');
      }
    }
  };

  const handleViewDetails = (loan) => {
    setSelectedLoan(loan);
    setShowDetailsModal(true);
  };

  const columns = [
    { 
      accessorKey: 'loanId', 
      header: 'Loan ID',
      cell: ({ row }) => row.original.loanId || `LN${String(row.original.id).slice(-6)}`
    },
    { 
      accessorKey: 'clientName', 
      header: 'Client Name',
      cell: ({ row }) => row.original.clientName || 'N/A'
    },
    { 
      accessorKey: 'productName', 
      header: 'Product',
      cell: ({ row }) => row.original.productName || 'N/A'
    },
    {
      accessorKey: 'loanAmount',
      header: 'Loan Amount',
      cell: ({ row }) => `₹${Number(row.original.loanAmount || row.original.price || 0).toLocaleString()}`,
    },
    {
      accessorKey: 'emiAmount',
      header: 'EMI',
      cell: ({ row }) => `₹${Number(row.original.emiAmount || row.original.emi || 0).toLocaleString()}`,
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const colors = { 
          Pending: 'warning', 
          Verified: 'info', 
          Approved: 'success', 
          Active: 'success',
          Rejected: 'destructive',
          Overdue: 'destructive',
          Paid: 'success'
        }
        return <Badge variant={colors[row.original.status] || 'secondary'}>{row.original.status}</Badge>
      },
    },
    {
      accessorKey: 'appliedDate',
      header: 'Applied Date',
      cell: ({ row }) => {
        try {
          const date = row.original.appliedDate || row.original.createdAt || new Date().toISOString();
          return new Date(date).toLocaleDateString();
        } catch (e) {
          return 'N/A';
        }
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => (
        <div className="flex space-x-2">
          <Button size="sm" variant="outline" onClick={() => handleViewDetails(row.original)}>
            <Eye className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={() => handleDeleteLoan(row.original.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
          My Loans
        </h1>
        <p className="text-sm md:text-base text-muted-foreground mt-1">Track all your loan applications</p>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by Date, LID, Name, Phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          {searchTerm && (
            <p className="text-sm text-muted-foreground mt-2">
              Found {filteredLoans.length} loan(s) matching "{searchTerm}"
            </p>
          )}
        </CardContent>
      </Card>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {filteredLoans.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchTerm ? 'No loans found matching your search' : 'No loan applications found'}
          </div>
        ) : filteredLoans.map((loan, index) => (
          <motion.div
            key={loan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl shadow-lg ${
                      loan.status === 'active' ? 'bg-gradient-to-br from-green-500 to-green-600' :
                      loan.status === 'overdue' ? 'bg-gradient-to-br from-red-500 to-red-600' :
                      'bg-gradient-to-br from-yellow-500 to-yellow-600'
                    }`}>
                      <CreditCard className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-base">{loan.loanId || `LN${String(loan.id).slice(-6)}`}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{loan.clientName || 'N/A'}</p>
                    </div>
                  </div>
                  <Badge variant={
                    loan.status === 'Active' || loan.status === 'Approved' || loan.status === 'Paid' ? 'success' :
                    loan.status === 'Overdue' || loan.status === 'Rejected' ? 'destructive' : 
                    loan.status === 'Verified' ? 'info' : 'warning'
                  }>
                    {loan.status || 'Pending'}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                      <DollarSign className="h-3 w-3" />
                      <span>Amount</span>
                    </div>
                    <p className="text-lg font-bold">₹{Number(loan.loanAmount || loan.price || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                      <DollarSign className="h-3 w-3" />
                      <span>EMI</span>
                    </div>
                    <p className="text-lg font-bold">₹{Number(loan.emiAmount || loan.emi || 0).toLocaleString()}</p>
                  </div>
                  {loan.nextDue && (
                    <div className="col-span-2">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                        <Calendar className="h-3 w-3" />
                        <span>Next Due</span>
                      </div>
                      <p className="text-sm font-semibold">{loan.nextDue}</p>
                    </div>
                  )}
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="w-full mt-3"
                  onClick={() => handleViewDetails(loan)}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  View Details
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block">
        {filteredLoans.length > 0 ? (
          <Table columns={columns} data={filteredLoans} searchPlaceholder="Search loans..." />
        ) : (
          <div className="text-center py-12 border rounded-lg">
            <p className="text-muted-foreground">
              {searchTerm ? 'No loans found matching your search' : 'No loan applications found'}
            </p>
          </div>
        )}
      </div>

      {/* Loan Details Modal */}
      <Modal
        isOpen={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title={`Loan Details - ${selectedLoan?.loanId || `LN${String(selectedLoan?.id).slice(-6)}`}`}
        size="xl"
      >
        {selectedLoan && (
          <div className="space-y-6">
            {/* Loan Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Loan Amount</p>
                    <p className="text-2xl font-bold !text-green-500">
                      ₹{Number(selectedLoan.loanAmount || selectedLoan.price || 0).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">EMI Amount</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ₹{Number(selectedLoan.emiAmount || selectedLoan.emi || 0).toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Tenure</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {selectedLoan.tenure || 12} months
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Full Name</label>
                      <p className="font-semibold">{selectedLoan.customerName || selectedLoan.clientName || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone Number</label>
                      <p className="font-semibold">{selectedLoan.customerPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email Address</label>
                      <p className="font-semibold">{selectedLoan.customerEmail || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Address</label>
                      <p className="font-semibold">{selectedLoan.customerAddress || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Aadhaar Number</label>
                      <p className="font-semibold">{selectedLoan.customerAadhaar || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">PAN Number</label>
                      <p className="font-semibold">{selectedLoan.customerPan || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Client Photo</label>
                      <div className="mt-2">
                        {selectedLoan.customerPhoto ? (
                          <img 
                            src={selectedLoan.customerPhoto} 
                            alt="Client Photo" 
                            className="w-32 h-32 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                            <User className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Aadhaar Card</label>
                      <div className="mt-2">
                        {selectedLoan.aadhaarFrontImage ? (
                          <img 
                            src={selectedLoan.aadhaarFrontImage} 
                            alt="Aadhaar Front" 
                            className="w-32 h-20 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-32 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                            <FileText className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Guarantor Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Guarantor Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Full Name</label>
                      <p className="font-semibold">{selectedLoan.guarantorName || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Phone Number</label>
                      <p className="font-semibold">{selectedLoan.guarantorPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email Address</label>
                      <p className="font-semibold">{selectedLoan.guarantorEmail || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Address</label>
                      <p className="font-semibold">{selectedLoan.guarantorAddress || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Aadhaar Number</label>
                      <p className="font-semibold">{selectedLoan.guarantorAadhaar || 'N/A'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Relationship</label>
                      <p className="font-semibold">{selectedLoan.guarantorRelationship || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Guarantor Photo</label>
                      <div className="mt-2">
                        {selectedLoan.guarantorPhoto ? (
                          <img 
                            src={selectedLoan.guarantorPhoto} 
                            alt="Guarantor Photo" 
                            className="w-32 h-32 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                            <Users className="w-12 h-12 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Guarantor Aadhaar</label>
                      <div className="mt-2">
                        {selectedLoan.guarantorAadhaarImage ? (
                          <img 
                            src={selectedLoan.guarantorAadhaarImage} 
                            alt="Guarantor Aadhaar" 
                            className="w-32 h-20 object-cover rounded-lg border"
                          />
                        ) : (
                          <div className="w-32 h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                            <FileText className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Product Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Product Name</label>
                    <p className="font-semibold">{selectedLoan.productName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Category</label>
                    <p className="font-semibold">{selectedLoan.productCategory || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Product Price</label>
                    <p className="font-semibold">₹{Number(selectedLoan.productPrice || 0).toLocaleString()}</p>
                  </div>
                </div>
                {selectedLoan.productImage && (
                  <div className="mt-4">
                    <label className="text-sm font-medium text-gray-500">Product Image</label>
                    <div className="mt-2">
                      <img 
                        src={selectedLoan.productImage} 
                        alt="Product" 
                        className="w-48 h-32 object-cover rounded-lg border"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bank Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Bank Information
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Bank Name</label>
                    <p className="font-semibold">{selectedLoan.bankName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Account Number</label>
                    <p className="font-semibold">{selectedLoan.accountNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">IFSC Code</label>
                    <p className="font-semibold">{selectedLoan.ifscCode || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Branch Name</label>
                    <p className="font-semibold">{selectedLoan.branchName || 'N/A'}</p>
                  </div>
                </div>
                {selectedLoan.passbookImage && (
                  <div className="mt-4">
                    <label className="text-sm font-medium text-gray-500">Passbook/Cheque</label>
                    <div className="mt-2">
                      <img 
                        src={selectedLoan.passbookImage} 
                        alt="Passbook" 
                        className="w-48 h-32 object-cover rounded-lg border"
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </Modal>
    </div>
  )
}
