import { useParams } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import loanStore from '../../store/loanStore'
import { FileText, User, Store, Calendar, DollarSign } from 'lucide-react'

export default function LoanDetails() {
  const { id } = useParams()
  const { loans } = loanStore()
  const loan = loans.find((l) => l.id === id || l.loanId === id)

  if (!loan) {
    return <div>Loan not found</div>
  }

  const totalPaid = loan.payments?.reduce((sum, payment) => sum + (payment.amount || 0), 0) || 0
  const remainingAmount = Math.max((loan.loanAmount || 0) - totalPaid, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Loan Details - {loan.loanId || loan.id}</h1>
          <p className="text-muted-foreground">Complete loan information and repayment schedule</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">Download Agreement</Button>
          <Button>Record Payment</Button>
        </div>
      </div>

      {/* Loan Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Loan Amount
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">₹{(loan.loanAmount || 0).toLocaleString()}</p>
            <p className="text-sm text-muted-foreground mt-1">
              @ {(loan.interestRate || 0)}% for {loan.tenure || 0} months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Repayment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">₹{totalPaid.toLocaleString()}</p>
            <p className="text-sm text-muted-foreground mt-1">
              Paid / ₹{(loan.loanAmount || 0).toLocaleString()} Total
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Badge
              variant={
                loan.status === 'Active'
                  ? 'success'
                  : loan.status === 'Overdue'
                  ? 'destructive'
                  : 'default'
              }
              className="text-lg px-4 py-2"
            >
              {loan.status}
            </Badge>
            {loan.nextDueDate && (
              <p className="text-sm text-muted-foreground mt-2">
                Next Due: {loan.nextDueDate}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Loan Details */}
      <Card>
        <CardHeader>
          <CardTitle>Loan Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Borrower</p>
              <p className="font-medium flex items-center gap-2">
                <User className="h-4 w-4" />
                {loan.clientName}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Shopkeeper</p>
              <p className="font-medium flex items-center gap-2">
                <Store className="h-4 w-4" />
                {loan.shopkeeperName || loan.submittedBy || 'Shopkeeper Portal'}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Disbursed Date</p>
              <p className="font-medium">{loan.disbursedDate || loan.approvedDate || 'Not disbursed'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Product</p>
              <p className="font-medium">{loan.productName || 'N/A'}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">EMI Amount</p>
              <p className="font-medium">₹{(loan.emiAmount || 0).toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Remaining Amount</p>
              <p className="font-medium">₹{remainingAmount.toLocaleString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Repayment Schedule */}
      <Card>
        <CardHeader>
          <CardTitle>Repayment Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(loan.payments || []).length === 0 && (
              <p className="text-sm text-muted-foreground">No repayments recorded yet.</p>
            )}
            {(loan.payments || []).map((payment, index) => (
              <div
                key={payment.id || index}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div>
                  <p className="font-medium">EMI #{payment.emiNumber || index + 1}</p>
                  <p className="text-sm text-muted-foreground">Paid: {payment.paymentDate}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium">₹{(payment.amount || 0).toLocaleString()}</p>
                  <Badge variant="success">
                    Paid via {payment.paymentMode || 'N/A'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
