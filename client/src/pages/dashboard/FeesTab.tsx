import { useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, FileText, Printer, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useAuth } from '../../components/AuthContext';
import type { FeeRecord } from '../../types/ums';

export default function FeesTab() {
  const { user } = useAuth();
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [payingFee, setPayingFee] = useState<FeeRecord | null>(null);
  const [paymentMode, setPaymentMode] = useState('UPI / NetBanking');
  const [busy, setBusy] = useState(false);
  const [receiptFee, setReceiptFee] = useState<FeeRecord | null>(null);

  useEffect(() => {
    apiRequest<{ fees: FeeRecord[] }>('/api/fees')
      .then((res) => setFees(res.fees))
      .finally(() => setLoading(false));
  }, []);

  async function confirmPayment() {
    if (!payingFee) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ fee: FeeRecord }>(`/api/fees/${payingFee.id}/pay`, {
        method: 'POST',
        body: JSON.stringify({ paymentMode }),
      });
      setFees((prev) => prev.map((f) => (f.id === res.fee.id ? res.fee : f)));
      setPayingFee(null);
      setReceiptFee(res.fee);
    } finally {
      setBusy(false);
    }
  }

  const paidTotal = fees.filter((f) => f.status === 'Paid').reduce((s, f) => s + f.amount, 0);
  const pendingTotal = fees.filter((f) => f.status === 'Pending').reduce((s, f) => s + f.amount, 0);

  if (loading) return <div className="ums-card">Loading fee ledger...</div>;

  return (
    <div>
      <div className="ums-page-header">
        <div>
          <h1 className="ums-page-title">Fee Ledger &amp; Payment Receipts</h1>
          <p className="ums-page-subtitle">
            View paid fee receipts or settle pending installments via simulated local checkout.
          </p>
        </div>
      </div>

      <div className="ums-stat-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="ums-stat-card">
          <div className="ums-stat-label">Total Paid</div>
          <div className="ums-stat-value" style={{ color: '#059669' }}>
            ₹{paidTotal.toLocaleString('en-IN')}
          </div>
          <div className="ums-stat-note">Verified in UMS Accounts</div>
        </div>
        <div className="ums-stat-card">
          <div className="ums-stat-label">Pending Dues</div>
          <div className="ums-stat-value" style={{ color: pendingTotal > 0 ? '#dc2626' : '#059669' }}>
            ₹{pendingTotal.toLocaleString('en-IN')}
          </div>
          <div className="ums-stat-note">
            {pendingTotal > 0 ? 'Action required before due date' : 'All dues cleared'}
          </div>
        </div>
        <div className="ums-stat-card">
          <div className="ums-stat-label">Student Account</div>
          <div className="ums-stat-value" style={{ fontSize: 19 }}>{user?.user_id}</div>
          <div className="ums-stat-note">{user?.name}</div>
        </div>
      </div>

      <section className="ums-card">
        <div className="ums-table-wrap">
          <table className="ums-table">
            <thead>
              <tr>
                <th>Term</th>
                <th>Fee Category</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Receipt / Mode</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {fees.map((fee) => (
                <tr key={fee.id}>
                  <td>
                    <span className="ums-badge ums-badge-gray">{fee.term}</span>
                  </td>
                  <td>
                    <strong>{fee.category}</strong>
                  </td>
                  <td>
                    <strong>₹{fee.amount.toLocaleString('en-IN')}</strong>
                  </td>
                  <td>{fee.due_date}</td>
                  <td>
                    <span
                      className={`ums-badge ${
                        fee.status === 'Paid' ? 'ums-badge-green' : 'ums-badge-red'
                      }`}
                    >
                      {fee.status}
                    </span>
                  </td>
                  <td>
                    {fee.receipt_no ? (
                      <div style={{ fontSize: 12 }}>
                        <div>
                          <strong>{fee.receipt_no}</strong>
                        </div>
                        <div style={{ color: '#6b7280' }}>{fee.payment_mode}</div>
                      </div>
                    ) : (
                      <span style={{ color: '#94a3b8', fontSize: 12 }}>—</span>
                    )}
                  </td>
                  <td>
                    {fee.status === 'Paid' ? (
                      <button
                        type="button"
                        className="ums-btn ums-btn-secondary ums-btn-sm"
                        onClick={() => setReceiptFee(fee)}
                      >
                        <FileText size={14} />
                        <span>View Receipt</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="ums-btn ums-btn-primary ums-btn-sm"
                        onClick={() => setPayingFee(fee)}
                      >
                        <CreditCard size={14} />
                        <span>Pay Now</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Simulated Payment Modal */}
      {payingFee && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 60,
          }}
        >
          <div className="ums-card" style={{ maxWidth: 460, width: '100%' }}>
            <div className="ums-card-header">
              <h3 className="ums-card-title">UMS Fee Payment (Local Simulation)</h3>
              <button
                type="button"
                onClick={() => setPayingFee(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: '#475569', marginTop: 0 }}>
              Settling <strong>{payingFee.category}</strong> ({payingFee.term})
            </p>
            <div
              style={{
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: 10,
                padding: 14,
                marginBottom: 16,
              }}
            >
              <div style={{ fontSize: 12, color: '#9a3412' }}>Payable Amount</div>
              <div style={{ fontSize: 24, fontWeight: 800, color: '#c2410c' }}>
                ₹{payingFee.amount.toLocaleString('en-IN')}
              </div>
            </div>
            <label style={{ display: 'block', fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>
              Select Payment Channel
            </label>
            <select
              className="ums-field"
              value={paymentMode}
              onChange={(e) => setPaymentMode(e.target.value)}
              style={{ marginBottom: 18 }}
            >
              <option value="UPI / NetBanking">UPI / NetBanking</option>
              <option value="Debit Card (RuPay / Visa)">Debit Card (RuPay / Visa)</option>
              <option value="Education Loan NEFT">Education Loan NEFT</option>
            </select>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="ums-btn ums-btn-secondary"
                onClick={() => setPayingFee(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="ums-btn ums-btn-primary"
                disabled={busy}
                onClick={confirmPayment}
              >
                {busy ? 'Processing...' : 'Confirm & Generate Receipt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receiptFee && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15,23,42,0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            zIndex: 60,
          }}
        >
          <div className="ums-card" style={{ maxWidth: 500, width: '100%' }}>
            <div className="ums-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={20} color="#059669" />
                <h3 className="ums-card-title">LPU Official Fee Receipt</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptFee(null)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 16, fontSize: 13 }}>
              <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 10, color: '#111827' }}>
                Lovely Professional University — Division of Accounts
              </div>
              <div style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Receipt No</span>
                  <strong>{receiptFee.receipt_no}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Student Name / ID</span>
                  <strong>
                    {user?.name} ({user?.user_id})
                  </strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Fee Head</span>
                  <span>{receiptFee.category}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Term</span>
                  <span>{receiptFee.term}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Paid On</span>
                  <span>{receiptFee.paid_at}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#6b7280' }}>Payment Mode</span>
                  <span>{receiptFee.payment_mode}</span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #e5e7eb',
                    paddingTop: 8,
                    marginTop: 4,
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Amount Paid</span>
                  <strong style={{ fontSize: 16, color: '#059669' }}>
                    ₹{receiptFee.amount.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                className="ums-btn ums-btn-secondary"
                onClick={() => window.print()}
              >
                <Printer size={14} />
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                className="ums-btn ums-btn-primary"
                onClick={() => setReceiptFee(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
