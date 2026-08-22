/* ============================================================
   EMPLOYEE PAYROLL
   - Salary summary blocks
   - Breakdown card
   - Payslip history table
   - "Download Payslip" is UI-only for now (shows a notice)
   ============================================================ */

import { useEffect, useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import StatusBadge from '../../components/StatusBadge';
import DataTable from '../../components/DataTable';
import { DownloadIcon } from '../../components/Icons';
import { currentEmployee, myPayslips, formatCurrency } from '../../data/mockData';
import { api } from '../../data/api';

export default function EmployeePayroll() {
  const [notice, setNotice] = useState('');
  const [payroll, setPayroll] = useState(null);
  const [history, setHistory] = useState([]);
  useEffect(() => {
    Promise.all([api.myPayroll(), api.myPayrollHistory()]).then(([current, all]) => {
      setPayroll(current);
      setHistory(all);
    }).catch(() => {});
  }, []);

  const salary = payroll || { basic_salary: currentEmployee.salary.basic, allowances: currentEmployee.salary.allowances, deductions: currentEmployee.salary.deductions };
  const net = payroll ? Number(payroll.net_salary) : salary.basic_salary + salary.allowances - salary.deductions;

  function handleDownload(row) {
    // UI only — later this calls GET /api/payslips/:id/download
    setNotice(`Payslip download for ${row.month} will be available once the backend is connected.`);
  }

  return (
    <>
      {/* Summary */}
      <div className="salary-summary mb-20">
        <div className="salary-block">
          <p className="salary-block-label">Basic Salary</p>
          <p className="salary-block-value">{formatCurrency(Number(salary.basic_salary))}</p>
        </div>
        <div className="salary-block">
          <p className="salary-block-label">Allowances</p>
          <p className="salary-block-value">{formatCurrency(Number(salary.allowances))}</p>
        </div>
        <div className="salary-block">
          <p className="salary-block-label">Deductions</p>
          <p className="salary-block-value">− {formatCurrency(Number(salary.deductions))}</p>
        </div>
        <div className="salary-block accent">
          <p className="salary-block-label">Net Monthly Salary</p>
          <p className="salary-block-value">{formatCurrency(net)}</p>
        </div>
      </div>

      {notice && (
        <div className="banner banner-info" role="status">
          ℹ️ {notice}
        </div>
      )}

      {/* History */}
      <Card
        title="Payroll History"
        subtitle="Your payslips for the last 6 months"
      >
        <DataTable
          columns={[
            { key: 'month', label: 'Month', render: (r) => <span className="cell-strong">{r.month}</span> },
            { key: 'basic', label: 'Basic', render: (r) => formatCurrency(r.basic) },
            { key: 'allowances', label: 'Allowances', render: (r) => formatCurrency(r.allowances) },
            { key: 'deductions', label: 'Deductions', render: (r) => `− ${formatCurrency(r.deductions)}` },
            {
              key: 'net',
              label: 'Net Salary',
              render: (r) => <b className="mono-num">{formatCurrency(r.net)}</b>,
            },
            { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
            {
              key: 'actions',
              label: '',
              align: 'right',
              render: (r) => (
                <Button variant="secondary" size="sm" onClick={() => handleDownload(r)}>
                  <DownloadIcon size={13} /> Payslip
                </Button>
              ),
            },
          ]}
          rows={history.length ? history.map((row) => ({ ...row, month: `${row.month}/${row.year}`, basic: Number(row.basic_salary), allowances: Number(row.allowances), deductions: Number(row.deductions), net: Number(row.net_salary), status: 'Current' })) : myPayslips}
          rowKey={(r) => r.id}
          emptyTitle="No payslips yet"
        />
      </Card>
    </>
  );
}