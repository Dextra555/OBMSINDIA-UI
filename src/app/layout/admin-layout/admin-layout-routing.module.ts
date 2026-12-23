import { NgModule } from '@angular/core';

import { RouterModule, Routes } from '@angular/router';

import { DashboardComponent } from 'src/app/modules/dashboard/dashboard.component';

import { AdminLayoutComponent } from './admin-layout.component';

import { BranchMasterComponent } from 'src/app/modules/master/branch-master/branch-master.component';

import { NewBranchComponent } from 'src/app/modules/master/branch-master/new-branch/new-branch.component';

import { ClientMasterComponent } from 'src/app/modules/master/client-master/client-master.component';

import { NewClientMasterComponent } from 'src/app/modules/master/client-master/new-client/new-client-master.component';

import { EmployeeMasterComponent } from 'src/app/modules/master/employee-master/employee-master.component';

import { NewEmployeeComponent } from 'src/app/modules/master/employee-master/new-employee/new-employee.component';

import { EmployeeTransferComponent } from 'src/app/modules/master/employee-transfer/employee-transfer.component';

import { ShiftTimingsComponent } from 'src/app/modules/master/shift-timings/shift-timings.component';

import { NewShiftTimingComponent } from 'src/app/modules/master/shift-timings/new-shift-timing/new-shift-timing.component';

import { EpfSlabComponent } from 'src/app/modules/master/epf-slab/epf-slab.component';

import { NewEpfSlabComponent } from 'src/app/modules/master/epf-slab/new-epf-slab/new-epf-slab.component';

import { SipSlabComponent } from 'src/app/modules/master/sip-slab/sip-slab.component';

import { NewSipSlabComponent } from 'src/app/modules/master/sip-slab/new-sip-slab/new-sip-slab.component';

import { NewIncomeTaxSlabComponent } from 'src/app/modules/master/income-tax-slab/new-income-tax-slab/new-income-tax-slab.component';

import { LeaveSlabComponent } from 'src/app/modules/master/leave-slab/leave-slab.component';

import { SocsoSlabComponent } from 'src/app/modules/master/socso-slab/socso-slab.component';

import { NewSocsoSlabComponent } from 'src/app/modules/master/socso-slab/new-socso-slab/new-socso-slab.component';

import { SalarySlabComponent } from 'src/app/modules/master/salary-slab/salary-slab.component';

import { NewSalarySlabComponent } from 'src/app/modules/master/salary-slab/new-salary-slab/new-salary-slab.component';

import { IncomeTaxSlabComponent } from '../../modules/master/income-tax-slab/income-tax-slab.component';

import { AgreementsComponent } from "../../modules/quotation-and-agreement/agreements/agreements.component";

import { QuotationsComponent } from "../../modules/quotation-and-agreement/quotations/quotations.component";

import { NewQuotationComponent } from "../../modules/quotation-and-agreement/quotations/new-quotation/new-quotation.component";

import { AgreementsDiscountReportComponent } from "../../modules/quotation-and-agreement/agreements-discount-report/agreements-discount-report.component";

import { AgreementTerminationComponent } from "../../modules/quotation-and-agreement/agreement-termination/agreement-termination.component";

import { NewAgreementTerminationComponent } from "../../modules/quotation-and-agreement/agreement-termination/new-agreement-termination/new-agreement-termination.component";

import { NewAgreementComponent } from "../../modules/quotation-and-agreement/agreements/new-agreement/new-agreement.component";

import { AssetMasterComponent } from "../../modules/inventory/asset-master/asset-master.component";

import { NewAssetComponent } from "../../modules/inventory/asset-master/new-asset/new-asset.component";

import { CategoryMasterComponent } from "../../modules/inventory/category-master/category-master.component";

import { NewCatergoryComponent } from "../../modules/inventory/category-master/new-catergory/new-catergory.component";

import { ItemMasterComponent } from "../../modules/inventory/item-master/item-master.component";

import { NewItemComponent } from "../../modules/inventory/item-master/new-item/new-item.component";

import { SupplierMasterComponent } from "../../modules/inventory/supplier-master/supplier-master.component";

import { NewSupplierComponent } from "../../modules/inventory/supplier-master/new-supplier/new-supplier.component";

import { RecepientMasterComponent } from "../../modules/inventory/recepient-master/recepient-master.component";

import { NewRecepientComponent } from "../../modules/inventory/recepient-master/new-recepient/new-recepient.component";

import { PurchaseBillsComponent } from "../../modules/inventory/purchase-bills/purchase-bills.component";

import { MaterialIssueComponent } from "../../modules/inventory/material-issue/material-issue.component";

import { EmployeemonthlyadvanceComponent } from 'src/app/modules/payroll/employee-monthly-advance/employeemonthlyadvance.component';

import { NewEmployeeMonthlyAdvanceComponent } from 'src/app/modules/payroll/employee-monthly-advance/new-employee-monthly-advance/new-employee-monthly-advance.component';

import { NewEmployeeLoanComponent } from 'src/app/modules/payroll/employee-loan/new-employee-loan.component';

import { NewEmployeeDailyAdvanceComponent } from 'src/app/modules/payroll/new-employee-daily-advance/new-employee-daily-advance.component';

import { NewEmployeeUniformLoanComponent } from 'src/app/modules/payroll/employee-uniform-loan/new-employee-uniform-loan.component';

import { MiscTransctionsComponent } from 'src/app/modules/payroll/misc-transctions/misc-transctions.component';

import { NewMiscTransactionsComponent } from 'src/app/modules/payroll/misc-transctions/new-misc-transactions/new-misc-transactions.component';

import { UserRegistrationComponent } from 'src/app/modules/administration/user-registration/user-registration.component';

import { BankListComponent } from 'src/app/modules/administration/bank-list/bank-list.component';

import { NewBankListComponent } from 'src/app/modules/administration/bank-list/new-bank-list/new-bank-list.component';

import { BankMasterComponent } from 'src/app/modules/administration/bank-master/bank-master.component';

import { NewBankMasterComponent } from 'src/app/modules/administration/bank-master/new-bank-master/new-bank-master.component';

import { NewChequeMasterComponent } from 'src/app/modules/administration/cheque-master/new-cheque-master/new-cheque-master.component';

import { ChequeMasterComponent } from 'src/app/modules/administration/cheque-master/cheque-master.component';

import { UserAccessRightsComponent } from 'src/app/modules/administration/user-access-rights/user-access-rights.component';

import { NewUserAccessRightsComponent } from 'src/app/modules/administration/user-access-rights/new-user-access-rights/new-user-access-rights.component';

import { UserBranchAccessComponent } from 'src/app/modules/administration/user-branch-access/user-branch-access.component';

import { NewUserBranchAccessComponent } from 'src/app/modules/administration/user-branch-access/new-user-branch-access/new-user-branch-access.component';

import { UserBankAccessComponent } from 'src/app/modules/administration/user-bank-access/user-bank-access.component';

import { NewUserBankAccessComponent } from 'src/app/modules/administration/user-bank-access/new-user-bank-access/new-user-bank-access.component';

import { NewLegalDemandActionComponent } from "../../modules/finance/legal-demand-action/new-legal-demand-action/new-legal-demand-action.component";

import { LegalDemandActionComponent } from "../../modules/finance/legal-demand-action/legal-demand-action.component";

import { ChequeStatusComponent } from "../../modules/finance/cheque-status/cheque-status.component";

import { NewReceiptComponent } from "../../modules/finance/receipts/new-receipt/new-receipt.component";

import { ReceiptsComponent } from "../../modules/finance/receipts/receipts.component";

import { PaymentsRecycleBinComponent } from "../../modules/finance/payments-recycle-bin/payments-recycle-bin.component";

import { PaymentsComponent } from "../../modules/finance/payments/payments.component";

import { InvoiceRecycleBinComponent } from "../../modules/finance/invoice-recycle-bin/invoice-recycle-bin.component";

import { BatchInvoiceComponent } from "../../modules/finance/batch-invoice/batch-invoice.component";

import { CreditNoteComponent } from "../../modules/finance/credit-note/credit-note.component";
import { DebitNoteComponent } from "../../modules/finance/debit-note/debit-note.component";

import { InvoiceComponent } from "../../modules/finance/invoice/invoice.component";

import { NewAttendanceComponent } from 'src/app/modules/payroll/attendance/new-attendance/new-attendance.component';

import { AttendanceDisplayComponent } from 'src/app/modules/payroll/attendance/attendance-display/attendance-display.component';

import { BulkAttendanceUploadComponent } from 'src/app/modules/payroll/attendance/bulk-attendance-upload/bulk-attendance-upload.component';

import { UtilityBillsComponent } from "../../modules/inventory/utility-bills/utility-bills.component";

import { FinanceChequeMasterComponent } from "../../modules/finance/finance-cheque-master/finance-cheque-master.component";

import { SalaryProcessingComponent } from 'src/app/modules/payroll/salary-processing/salary-processing.component';

import { RbiBankSalaryProcessComponent } from 'src/app/modules/payroll/rbi-bank-salary-process/rbi-bank-salary-process.component';

import { RbiBankAdvanceSalaryProcessComponent } from 'src/app/modules/payroll/rbi-bank-advance-salary-process/rbi-bank-advance-salary-process.component';

import { PrintInvoiceComponent } from "../../modules/finance/invoice/print-invoice/print-invoice.component";

import { ReportComponent } from "../../modules/report/report/report.component";

import { UserReportComponent } from "../../modules/report/user-report/user-report.component";

import { EmployeeListComponent } from "../../modules/report/master/employee-list/employee-list.component";

import { BranchReportComponent } from "../../modules/report/master/branch-report/branch-report.component";

import { ClientMasterReportComponent } from 'src/app/modules/report/master/client-master-report/client-master-report.component';

import { KKDNComponent } from 'src/app/modules/report/master/kkdn/kkdn.component';

import { MonthlyAdvanceReportComponent } from 'src/app/modules/report/payroll/monthly-advance-report/monthly-advance-report.component';

import { HQStockLedgerComponent } from "../../modules/report/inventory/hq-stock-ledger/hq-stock-ledger.component";

import { BranchStockLedgerComponent } from "../../modules/report/inventory/branch-stock-ledger/branch-stock-ledger.component";

import { PaySheetComponent } from "../../modules/report/payroll/pay-sheet/pay-sheet.component";

import { YearlyPaySheetComponent } from "../../modules/report/payroll/yearly-pay-sheet/yearly-pay-sheet.component";

import { PayHistoryComponent } from "../../modules/report/payroll/pay-history/pay-history.component";

import { PayslipReportComponent } from 'src/app/modules/report/payroll/payslip-report/payslip-report.component';

import { Payslip2ReportComponent } from 'src/app/modules/report/payroll/payslip2-report/payslip2-report.component';

import { Payslip3ReportComponent } from 'src/app/modules/report/payroll/payslip3-report/payslip3-report.component';

import { IncomeTaxFormComponent } from 'src/app/modules/report/payroll/income-tax-form/income-tax-form.component';

import { LeaveRegisterReportComponent } from 'src/app/modules/report/payroll/leave-register-report/leave-register-report.component';

import { LeaveApplicationFormComponent } from 'src/app/modules/report/payroll/leave-application-form/leave-application-form.component';

import { NetpayReportsComponent } from 'src/app/modules/report/payroll/netpay-reports/netpay-reports.component';

import { MiscTransactionReportComponent } from 'src/app/modules/report/payroll/misc-transaction-report/misc-transaction-report.component';

import { CheckroleReportComponent } from 'src/app/modules/report/payroll/checkrole-report/checkrole-report.component';

import { PaymentVoucherSummaryComponent } from "../../modules/report/finance/payment-voucher-summary/payment-voucher-summary.component";

import { ReceiptVoucherSummaryComponent } from "../../modules/report/finance/receipt-voucher-summary/receipt-voucher-summary.component";

import { BranchTransactionsComponent } from "../../modules/report/finance/branch-transactions/branch-transactions.component";

import { BranchCollectionsComponent } from "../../modules/report/finance/branch-collections/branch-collections.component";

import { BranchPaymentSummaryComponent } from "../../modules/report/finance/branch-payment-summary/branch-payment-summary.component";

import { ChequeStatusReportComponent } from "../../modules/report/finance/cheque-status-report/cheque-status-report.component";

import { CreditNoteSummaryComponent } from "../../modules/report/finance/credit-note-summary/credit-note-summary.component";

import { CreditNoteReportComponent } from "../../modules/report/finance/credit-note-report/credit-note-report.component";

import { DebitNoteReportComponent } from "../../modules/report/finance/debit-note-report/debit-note-report.component";

import { AuthGuard } from 'src/app/service/auth.guard';

import { LoanLedgerReportComponent } from 'src/app/modules/report/payroll/loan-ledger-report/loan-ledger-report.component';

import { EpfStatementReportComponent } from 'src/app/modules/report/payroll/epf-statement-report/epf-statement-report.component';

import { SocsoStatementReportComponent } from 'src/app/modules/report/payroll/socso-statement-report/socso-statement-report.component';

import { SipStatementReportComponent } from 'src/app/modules/report/payroll/sip-statement-report/sip-statement-report.component';

import { BankSalaryStatementReportComponent } from 'src/app/modules/report/payroll/bank-salary-statement-report/bank-salary-statement-report.component';

import { BankSalaryStatement2ReportComponent } from 'src/app/modules/report/payroll/bank-salary-statement2-report/bank-salary-statement2-report.component';

import { ListSummaryReportComponent } from 'src/app/modules/report/payroll/list-summary-report/list-summary-report.component';

import { InvoiceCollectionStatusReportComponent } from "../../modules/report/finance/invoice-collection-status-report/invoice-collection-status-report.component";

import { MonthlyInvoiceStatusComponent } from "../../modules/report/finance/monthly-invoice-status/monthly-invoice-status.component";

import { DeletedInvoiceDetailsComponent } from "../../modules/report/finance/deleted-invoice-details/deleted-invoice-details.component";

import { ClientStatementComponent } from "../../modules/report/finance/client-statement/client-statement.component";

import { SupplierStatementComponent } from "../../modules/report/finance/supplier-statement/supplier-statement.component";

import { InvoiceAgeingComponent } from "../../modules/report/finance/invoice-ageing/invoice-ageing.component";
import { PaymentDueListComponent } from "../../modules/report/finance/payment-due-list/payment-due-list.component";

import { ProfitAndLossComponent } from 'src/app/modules/report/finance/profit-and-loss/profit-and-loss.component';

import { SeparatedProfitLossComponent } from 'src/app/modules/report/finance/separated-profit-loss/separated-profit-loss.component';

import { InvoiceReportComponent } from 'src/app/modules/report/finance/invoice-report/invoice-report.component';

import { PrintIndianInvoiceComponent } from 'src/app/modules/report/finance/print-indian-invoice/print-indian-invoice.component';

import { SalesInvoiceCollectionReportComponent } from 'src/app/modules/report/finance/sales-invoice-collection-report/sales-invoice-collection-report.component';
import { SalesInvoiceReportComponent } from 'src/app/modules/report/finance/sales-invoice-report/sales-invoice-report.component';

import { SearchReceiptsComponent } from 'src/app/modules/finance/receipts/search-receipts/search-receipts.component';

import { SearchPaymentsComponent } from 'src/app/modules/finance/payments/search-payments/search-payments.component';
import { CategorySearchComponent } from 'src/app/modules/finance/payments/search-payments/category-search/category-search.component';

import { UniformLoanReportComponent } from 'src/app/modules/payroll/employee-uniform-loan/uniform-loan-report/uniform-loan-report.component';
import { SearchEmployeeUniformLoanComponent } from 'src/app/modules/payroll/employee-uniform-loan/search-employee-uniform-loan/search-employee-uniform-loan.component';
import { UniformLoanStockLinkComponent } from 'src/app/modules/payroll/employee-uniform-loan/uniform-loan-stock-link/uniform-loan-stock-link.component';

import { DailyAdvanceVoucherReportComponent } from 'src/app/modules/payroll/new-employee-daily-advance/daily-advance-voucher-report/daily-advance-voucher-report.component';

import { LoanVoucherReportComponent } from 'src/app/modules/payroll/employee-loan/loan-voucher-report/loan-voucher-report.component';

import { VoucherFilterReportComponent } from 'src/app/modules/payroll/voucher-filter-report/voucher-filter-report.component';

import { AccountingProfitAndLossComponent } from 'src/app/modules/report/accounting/accounting-profit-and-loss/accounting-profit-and-loss.component';

import { BalanceSheetReportComponent } from 'src/app/modules/report/accounting/balance-sheet-report/balance-sheet-report.component';

import { ProfitAndLossWithoutContraComponent } from 'src/app/modules/report/accounting/profit-and-loss-without-contra/profit-and-loss-without-contra.component';
import { PlYearReportComponent } from 'src/app/modules/report/accounting/pl-year-report/pl-year-report.component';

import { TrailBalanceReportComponent } from 'src/app/modules/report/accounting/trail-balance-report/trail-balance-report.component';

import { BankReconciliationReportComponent } from 'src/app/modules/report/accounting/bank-reconciliation-report/bank-reconciliation-report.component';

import { GeneralLedgerReportComponent } from 'src/app/modules/report/accounting/general-ledger-report/general-ledger-report.component';

import { ClientComplianceReportComponent } from 'src/app/modules/report/payroll/client-compliance-report/client-compliance-report.component';

import { TdsReportComponent } from 'src/app/modules/report/finance/tds-report/tds-report.component';

import { EsiStatementReportComponent } from 'src/app/modules/report/payroll/esi-statement-report/esi-statement-report.component';

import { SearchUtilityBillsComponent } from 'src/app/modules/inventory/utility-bills/search-utility-bills/search-utility-bills.component';

import { ProfessionalTaxStatementReportComponent } from 'src/app/modules/report/payroll/professional-tax-statement-report/professional-tax-statement-report.component';

import { NonComplianceReportComponent } from 'src/app/modules/report/payroll/non-compliance-report/non-compliance-report.component';

import { PfStatementReportComponent } from 'src/app/modules/report/payroll/pf-statement-report/pf-statement-report.component';

import { GstStatementReportComponent } from 'src/app/modules/report/payroll/gst-statement-report/gst-statement-report.component';



import { AccGlDataListComponent } from 'src/app/modules/Accounting/acc-gl-data-list/acc-gl-data-list.component';

import { PrintInvoiceComputerGeneratedComponent } from 'src/app/modules/finance/invoice/print-invoice-computer-generated/print-invoice-computer-generated.component';

import { PrintVoucherReportComponent } from 'src/app/modules/finance/payments/print-voucher-report/print-voucher-report.component';

import { ReceiptVoucherReportComponent } from 'src/app/modules/finance/receipts/receipt-voucher-report/receipt-voucher-report.component';

import { EmployeeHistoryComponent } from 'src/app/modules/master/employee-history/employee-history.component';

import { PfSlabComponent } from '../../modules/master/pf-slab/pf-slab.component';
import { NewPfSlabComponent } from '../../modules/master/pf-slab/new-pf-slab/new-pf-slab.component';

import { EsiSlabComponent } from '../../modules/master/esi-slab/esi-slab.component';
import { NewEsiSlabComponent } from '../../modules/master/esi-slab/new-esi-slab/new-esi-slab.component';

import { TdsSlabComponent } from '../../modules/master/tds-slab/tds-slab.component';
import { NewTdsSlabComponent } from '../../modules/master/tds-slab/new-tds-slab/new-tds-slab.component';
import { EmployeeTdsComputationComponent } from '../../modules/master/employee-tds-computation/employee-tds-computation.component';

import { GstSlabComponent } from "../../modules/master/gst-slab/gst-slab.component";
import { NewGstSlabComponent } from "../../modules/master/gst-slab/new-gst-slab/new-gst-slab.component";

import { ServiceTypeComponent } from "../../modules/master/service-type/service-type.component";

import { NewServiceTypeComponent } from "../../modules/master/service-type/new-service-type/new-service-type.component";

import { ViewServiceTypeComponent } from "../../modules/master/service-type/view-service-type/view-service-type.component";

import { TdsMasterComponent } from "../../modules/master/tds-master/tds-master.component";
import { NewTdsMasterComponent } from "../../modules/master/tds-master/new-tds-master/new-tds-master.component";

import { ProfessionalTaxSlabComponent } from "../../modules/master/professional-tax-slab/professional-tax-slab.component";

import { DepartmentMasterComponent } from 'src/app/modules/master/department-master/department-master.component';

import { DesignationMasterComponent } from 'src/app/modules/master/designation-master/designation-master.component';



// Inventory components (from FWG-Malasiya)
import { InventoryDashboardComponent } from '../../modules/inventory/inventory-dashboard/inventory-dashboard.component';
import { BrandMasterComponent } from '../../modules/inventory/brand-master/brand-master.component';
import { NewBrandComponent } from '../../modules/inventory/brand-master/new-brand/new-brand.component';
import { UOMMasterComponent } from '../../modules/inventory/uom-master/uom-master.component';
import { NewUOMComponent } from '../../modules/inventory/uom-master/new-uom/new-uom.component';
import { WarehouseMasterComponent } from '../../modules/inventory/warehouse-master/warehouse-master.component';
import { NewWarehouseComponent } from '../../modules/inventory/warehouse-master/new-warehouse/new-warehouse.component';
import { OpeningStockComponent } from '../../modules/inventory/opening-stock/opening-stock.component';
import { NewOpeningStockComponent } from '../../modules/inventory/opening-stock/new-opening-stock/new-opening-stock.component';
import { StockLedgerComponent } from '../../modules/inventory/stock-ledger/stock-ledger.component';
import { PurchaseRequisitionComponent } from '../../modules/inventory/purchase-requisition/purchase-requisition.component';
import { NewPRComponent } from '../../modules/inventory/purchase-requisition/new-pr/new-pr.component';
import { PurchaseOrderComponent } from '../../modules/inventory/purchase-order/purchase-order.component';
import { NewPOComponent } from '../../modules/inventory/purchase-order/new-po/new-po.component';
import { GoodsReceiptComponent } from '../../modules/inventory/goods-receipt/goods-receipt.component';
import { NewGRNComponent } from '../../modules/inventory/goods-receipt/new-grn/new-grn.component';
import { GrnSerialEntryComponent } from '../../modules/inventory/goods-receipt/grn-serial-entry/grn-serial-entry.component';
import { PurchaseReturnComponent } from '../../modules/inventory/purchase-return/purchase-return.component';
import { NewReturnComponent } from '../../modules/inventory/purchase-return/new-return/new-return.component';
import { StockIssueComponent } from '../../modules/inventory/stock-issue/stock-issue.component';
import { NewStockIssueComponent } from '../../modules/inventory/stock-issue/new-stock-issue/new-stock-issue.component';
import { StockIssueReturnComponent } from '../../modules/inventory/stock-issue-return/stock-issue-return.component';
import { NewStockIssueReturnComponent } from '../../modules/inventory/stock-issue-return/new-stock-issue-return/new-stock-issue-return.component';
import { StockTransferComponent } from '../../modules/inventory/stock-transfer/stock-transfer.component';
import { NewStockTransferComponent } from '../../modules/inventory/stock-transfer/new-stock-transfer/new-stock-transfer.component';
import { BranchStockRequestComponent } from '../../modules/inventory/branch-stock-request/branch-stock-request.component';
import { NewBSRComponent } from '../../modules/inventory/branch-stock-request/new-bsr/new-bsr.component';
import { StockAdjustmentComponent } from '../../modules/inventory/stock-adjustment/stock-adjustment.component';
import { NewStockAdjustmentComponent } from '../../modules/inventory/stock-adjustment/new-stock-adjustment/new-stock-adjustment.component';
import { StockDamageLossComponent } from '../../modules/inventory/stock-damage-loss/stock-damage-loss.component';
import { NewStockDamageLossComponent } from '../../modules/inventory/stock-damage-loss/new-stock-damage-loss/new-stock-damage-loss.component';
import { EmployeeItemHoldingComponent } from '../../modules/inventory/employee-item-holding/employee-item-holding.component';
import { StockBalanceSummaryComponent } from '../../modules/inventory/stock-balance-summary/stock-balance-summary.component';
import { EmployeeIssueRegisterComponent } from '../../modules/inventory/employee-issue-register/employee-issue-register.component';
import { AssetAllocationComponent } from '../../modules/inventory/asset-allocation/asset-allocation.component';
import { AssetTransferComponent } from '../../modules/inventory/asset-transfer/asset-transfer.component';
import { AssetReturnComponent } from '../../modules/inventory/asset-return/asset-return.component';
import { AssetMaintenanceComponent } from '../../modules/inventory/asset-maintenance/asset-maintenance.component';
import { AssetDamageComponent } from '../../modules/inventory/asset-damage/asset-damage.component';
import { AssetDisposalComponent } from '../../modules/inventory/asset-disposal/asset-disposal.component';
import { AssetMovementHistoryComponent } from '../../modules/inventory/asset-movement-history/asset-movement-history.component';
import { AssetLocationComponent } from '../../modules/inventory/asset-location/asset-location.component';
import { StockLedgerReportComponent } from '../../modules/report/inventory/stock-ledger-report/stock-ledger-report.component';
import { CurrentStockReportComponent } from '../../modules/report/inventory/current-stock-report/current-stock-report.component';
import { StockMovementReportComponent } from '../../modules/report/inventory/stock-movement-report/stock-movement-report.component';
import { StockInGRNReportComponent } from '../../modules/report/inventory/stock-in-grn-report/stock-in-grn-report.component';
import { StockIssueListReportComponent } from '../../modules/report/inventory/stock-issue-list-report/stock-issue-list-report.component';
import { ItemCategoryStockReportComponent } from '../../modules/report/inventory/item-category-stock-report/item-category-stock-report.component';
import { WarehouseStockReportComponent } from '../../modules/report/inventory/warehouse-stock-report/warehouse-stock-report.component';
import { SupplierPurchaseReportComponent } from '../../modules/report/inventory/supplier-purchase-report/supplier-purchase-report.component';
import { LowStockReportComponent } from '../../modules/report/inventory/low-stock-report/low-stock-report.component';
import { StockTransferReportComponent } from '../../modules/report/inventory/stock-transfer-report/stock-transfer-report.component';
import { StockAdjDamageLossReportComponent } from '../../modules/report/inventory/stock-adj-damage-loss-report/stock-adj-damage-loss-report.component';
import { PurchaseIssueReturnReportComponent } from '../../modules/report/inventory/purchase-issue-return-report/purchase-issue-return-report.component';
import { InventoryValuationReportComponent } from '../../modules/report/inventory/inventory-valuation-report/inventory-valuation-report.component';
import { BranchAssetReportComponent } from '../../modules/report/inventory/branch-asset-report/branch-asset-report.component';
import { AssetMovementReportComponent } from '../../modules/report/inventory/asset-movement-report/asset-movement-report.component';

// Approvals & Notifications (from FWG-Malasiya)
import { ApprovalSetupComponent } from 'src/app/modules/administration/approval-setup/approval-setup.component';
import { PendingApprovalsComponent } from '../../modules/administration/pending-approvals/pending-approvals.component';
import { ApprovalHistoryComponent } from '../../modules/administration/approval-history/approval-history.component';
import { NotificationListComponent } from '../../modules/administration/notification-list/notification-list.component';
import { ActiveUsersComponent } from 'src/app/modules/administration/active-users/active-users.component';

const routes: Routes = [

  // { path: '', component: AdminLayoutComponent },

  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },



  //Master module

  { path: 'master/branch-master', component: BranchMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/branch-master/new-branch', component: NewBranchComponent, canActivate: [AuthGuard] },

  { path: 'master/client-master', component: ClientMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/client-master/new-client', component: NewClientMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/employee-master', component: EmployeeMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/employee-master/new-employee', component: NewEmployeeComponent, canActivate: [AuthGuard] },

  { path: 'master/employee-master/edit-employee/:EMP_ID', component: NewEmployeeComponent, canActivate: [AuthGuard] },

  { path: 'master/employee-transfer', component: EmployeeTransferComponent, canActivate: [AuthGuard] },

  { path: 'master/shift-timings', component: ShiftTimingsComponent, canActivate: [AuthGuard] },

  { path: 'master/shift-timings/new-shift-timing', component: NewShiftTimingComponent, canActivate: [AuthGuard] },

  { path: 'master/epf-slab', component: EpfSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/epf-slab/new-epf-slab', component: NewEpfSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/sip-slab', component: SipSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/sip-slab/new-sip-slab', component: NewSipSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/salary-slab', component: SalarySlabComponent, canActivate: [AuthGuard] },

  { path: 'master/salary-slab/new-salary-slab', component: NewSalarySlabComponent, canActivate: [AuthGuard] },

  { path: 'master/income-tax-slab/new-income-tax-slab', component: NewIncomeTaxSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/leave-slab', component: LeaveSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/socso-slab', component: SocsoSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/socso-slab/new-socso-slab', component: NewSocsoSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/income-tax-slab', component: IncomeTaxSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/income-tax-slab/new-income-tax-slab', component: NewIncomeTaxSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/employee-history', component: EmployeeHistoryComponent, canActivate: [AuthGuard] },



  // Indian Statutory Compliance

  { path: 'master/pf-slab', component: PfSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/pf-slab/new-pf-slab', component: NewPfSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/esi-slab', component: EsiSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/esi-slab/new-esi-slab', component: NewEsiSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/esi-slab/edit-esi-slab/:id', component: NewEsiSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/tds-slab', component: TdsSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/tds-slab/add', component: NewTdsSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/tds-slab/edit/:id', component: NewTdsSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/tds-slab/details/:id', component: NewTdsSlabComponent, canActivate: [AuthGuard] },
  { path: 'master/employee-tds-computation', component: EmployeeTdsComputationComponent, canActivate: [AuthGuard] },

  { path: 'master/gst-slab', component: GstSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/gst-slab/add', component: NewGstSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/gst-slab/edit/:id', component: NewGstSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/professional-tax-slab', component: ProfessionalTaxSlabComponent, canActivate: [AuthGuard] },

  { path: 'master/service-type', component: ServiceTypeComponent, canActivate: [AuthGuard] },

  { path: 'master/service-type/new', component: NewServiceTypeComponent, canActivate: [AuthGuard] },

  { path: 'master/service-type/edit/:id', component: NewServiceTypeComponent, canActivate: [AuthGuard] },

  { path: 'master/service-type/details/:id', component: ViewServiceTypeComponent, canActivate: [AuthGuard] },

  { path: 'master/tds-master', component: TdsMasterComponent, canActivate: [AuthGuard] },
  { path: 'master/tds-master/new', component: NewTdsMasterComponent, canActivate: [AuthGuard] },
  { path: 'master/tds-master/edit/:id', component: NewTdsMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/department-master', component: DepartmentMasterComponent, canActivate: [AuthGuard] },

  { path: 'master/designation-master', component: DesignationMasterComponent, canActivate: [AuthGuard] },



  //Quotation and agreement module

  { path: 'quotation-and-agreement/quotations', component: QuotationsComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/quotations/new-quotation', component: NewQuotationComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/quotations/edit-quotation/:ID', component: NewQuotationComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreements', component: AgreementsComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreements-discount-report', component: AgreementsDiscountReportComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreement-termination', component: AgreementTerminationComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreement-termination/new-agreement-termination', component: NewAgreementTerminationComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreement-termination/edit-agreement-termination/:ID', component: NewAgreementTerminationComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreements/new-agreement', component: NewAgreementComponent, canActivate: [AuthGuard] },

  { path: 'quotation-and-agreement/agreements/edit-agreement/:ID', component: NewAgreementComponent, canActivate: [AuthGuard] },



  //Inventory module

  { path: 'inventory/asset-master', component: AssetMasterComponent, canActivate: [AuthGuard] },

  { path: 'inventory/asset-master/new-asset', component: NewAssetComponent, canActivate: [AuthGuard] },

  { path: 'inventory/asset-master/new-asset/:ID', component: NewAssetComponent, canActivate: [AuthGuard] },

  { path: 'inventory/category-master', component: CategoryMasterComponent, canActivate: [AuthGuard] },

  { path: 'inventory/category-master/new-category', component: NewCatergoryComponent, canActivate: [AuthGuard] },

  { path: 'inventory/category-master/new-category/:ID', component: NewCatergoryComponent, canActivate: [AuthGuard] },

  { path: 'inventory/item-master', component: ItemMasterComponent, canActivate: [AuthGuard] },

  { path: 'inventory/item-master/new-item', component: NewItemComponent, canActivate: [AuthGuard] },

  { path: 'inventory/item-master/new-item/:ID', component: NewItemComponent, canActivate: [AuthGuard] },

  { path: 'inventory/supplier-master', component: SupplierMasterComponent, canActivate: [AuthGuard] },

  { path: 'inventory/supplier-master/new-supplier', component: NewSupplierComponent, canActivate: [AuthGuard] },

  { path: 'inventory/supplier-master/new-supplier/:ID', component: NewSupplierComponent, canActivate: [AuthGuard] },

  { path: 'inventory/recepient-master', component: RecepientMasterComponent, canActivate: [AuthGuard] },

  { path: 'inventory/recepient-master/new-recepient', component: NewRecepientComponent, canActivate: [AuthGuard] },

  { path: 'inventory/recepient-master/new-recepient/:ID', component: NewRecepientComponent, canActivate: [AuthGuard] },

  { path: 'inventory/utility-bills', component: UtilityBillsComponent, canActivate: [AuthGuard] },

  { path: 'inventory/purchase-bills', component: PurchaseBillsComponent, canActivate: [AuthGuard] },

  { path: 'inventory/material-issue', component: MaterialIssueComponent, canActivate: [AuthGuard] },



  //Payroll module

  { path: 'payroll/employee-monthly-advance', component: EmployeemonthlyadvanceComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-employee-monthly-advance', component: NewEmployeeMonthlyAdvanceComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-employee-daily-advance', component: NewEmployeeDailyAdvanceComponent, canActivate: [AuthGuard] },

  { path: 'payroll/daily-advance-voucher-report', component: DailyAdvanceVoucherReportComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-employee-loan', component: NewEmployeeLoanComponent, canActivate: [AuthGuard] },

  { path: 'payroll/loan-voucher-report', component: LoanVoucherReportComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-employee-uniform-loan', component: NewEmployeeUniformLoanComponent, canActivate: [AuthGuard] },

  { path: 'payroll/uniform-loan-report', component: UniformLoanReportComponent, canActivate: [AuthGuard] },
  { path: 'payroll/search-employee-uniform-loan', component: SearchEmployeeUniformLoanComponent, canActivate: [AuthGuard] },
  { path: 'payroll/uniform-loan-stock-link', component: UniformLoanStockLinkComponent, canActivate: [AuthGuard] },

  { path: 'payroll/voucher-filter-report', component: VoucherFilterReportComponent, canActivate: [AuthGuard] },

  { path: 'payroll/misc-transactions', component: MiscTransctionsComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-misc-transactions', component: NewMiscTransactionsComponent, canActivate: [AuthGuard] },

  { path: 'payroll/new-attendance', component: NewAttendanceComponent, canActivate: [AuthGuard] },

  { path: 'payroll/bulk-attendance-upload', component: BulkAttendanceUploadComponent, canActivate: [AuthGuard] },

  { path: 'payroll/attendance-display', component: AttendanceDisplayComponent, canActivate: [AuthGuard] },

  { path: 'payroll/salary-processing', component: SalaryProcessingComponent, canActivate: [AuthGuard] },

  { path: 'payroll/report/rbi-bank-salary-process', component: RbiBankSalaryProcessComponent, canActivate: [AuthGuard] },

  { path: 'payroll/report/rbi-bank-advance-salary-process', component: RbiBankAdvanceSalaryProcessComponent, canActivate: [AuthGuard] },



  //Administration module

  { path: 'administration/user-registration', component: UserRegistrationComponent, canActivate: [AuthGuard] },

  { path: 'administration/bank-list', component: BankListComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-bank-list', component: NewBankListComponent, canActivate: [AuthGuard] },

  { path: 'administration/bank-master', component: BankMasterComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-bank-master', component: NewBankMasterComponent, canActivate: [AuthGuard] },

  { path: 'administration/cheque-master', component: ChequeMasterComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-cheque-master', component: NewChequeMasterComponent, canActivate: [AuthGuard] },

  { path: 'administration/user-access-rights', component: UserAccessRightsComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-user-access-rights', component: NewUserAccessRightsComponent, canActivate: [AuthGuard] },

  { path: 'administration/user-branch-access', component: UserBranchAccessComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-user-branch-access', component: NewUserBranchAccessComponent, canActivate: [AuthGuard] },

  { path: 'administration/user-bank-access', component: UserBankAccessComponent, canActivate: [AuthGuard] },

  { path: 'administration/new-user-bank-access', component: NewUserBankAccessComponent, canActivate: [AuthGuard] },



  //Finance module

  { path: 'finance/invoice', component: InvoiceComponent, canActivate: [AuthGuard] },

  { path: 'finance/batch-invoice', component: BatchInvoiceComponent, canActivate: [AuthGuard] },

  { path: 'finance/invoice-recycle-bin', component: InvoiceRecycleBinComponent, canActivate: [AuthGuard] },

  { path: 'finance/credit-note', component: CreditNoteComponent, canActivate: [AuthGuard] },

  { path: 'finance/debit-note', component: DebitNoteComponent, canActivate: [AuthGuard] },

  { path: 'finance/payments', component: PaymentsComponent, canActivate: [AuthGuard] },

  { path: 'finance/search-payments', component: SearchPaymentsComponent, canActivate: [AuthGuard] },

  { path: 'finance/category-search', component: CategorySearchComponent, canActivate: [AuthGuard] },

  { path: 'finance/payments-recycle-bin', component: PaymentsRecycleBinComponent, canActivate: [AuthGuard] },

  { path: 'finance/receipts', component: ReceiptsComponent, canActivate: [AuthGuard] },

  { path: 'finance/receipts/new-receipt', component: NewReceiptComponent, canActivate: [AuthGuard] },

  { path: 'finance/receipts/search-receipt', component: SearchReceiptsComponent, canActivate: [AuthGuard] },

  { path: 'finance/cheque-status', component: ChequeStatusComponent, canActivate: [AuthGuard] },

  { path: 'finance/cheque-master', component: FinanceChequeMasterComponent, canActivate: [AuthGuard] },

  { path: 'finance/legal-demand-action', component: LegalDemandActionComponent, canActivate: [AuthGuard] },

  { path: 'finance/legal-demand-action/new-legal-demand-action', component: NewLegalDemandActionComponent, canActivate: [AuthGuard] },

  { path: 'finance/legal-demand-action/new-legal-demand-action/:ID', component: NewLegalDemandActionComponent, canActivate: [AuthGuard] },

  { path: 'finance/invoice/print-invoice', component: PrintInvoiceComponent, canActivate: [AuthGuard] },

  { path: 'finance/utility-search', component: SearchUtilityBillsComponent, canActivate: [AuthGuard] },





  //Master Report

  { path: 'report/:ReportName', component: ReportComponent, canActivate: [AuthGuard] },

  { path: 'master/report/branch-report', component: BranchReportComponent, canActivate: [AuthGuard] },

  { path: 'master/report/employee-list', component: EmployeeListComponent, canActivate: [AuthGuard] },

  { path: 'master/report/client-master-report', component: ClientMasterReportComponent, canActivate: [AuthGuard] },

  { path: 'master/report/kkdn', component: KKDNComponent, canActivate: [AuthGuard] },



  //Inventory report module

  { path: 'inventory/report/hq-stock-ledger', component: HQStockLedgerComponent, canActivate: [AuthGuard] },

  { path: 'inventory/report/branch-stock-ledger', component: BranchStockLedgerComponent, canActivate: [AuthGuard] },

  // Inventory routes (from FWG-Malasiya)
  { path: 'inventory/dashboard', component: InventoryDashboardComponent, canActivate: [AuthGuard] },
  { path: 'inventory/brand-master', component: BrandMasterComponent, canActivate: [AuthGuard] },
  { path: 'inventory/brand-master/new-brand', component: NewBrandComponent, canActivate: [AuthGuard] },
  { path: 'inventory/brand-master/new-brand/:ID', component: NewBrandComponent, canActivate: [AuthGuard] },
  { path: 'inventory/uom-master', component: UOMMasterComponent, canActivate: [AuthGuard] },
  { path: 'inventory/uom-master/new-uom', component: NewUOMComponent, canActivate: [AuthGuard] },
  { path: 'inventory/uom-master/new-uom/:ID', component: NewUOMComponent, canActivate: [AuthGuard] },
  { path: 'inventory/warehouse-master', component: WarehouseMasterComponent, canActivate: [AuthGuard] },
  { path: 'inventory/warehouse-master/new-warehouse', component: NewWarehouseComponent, canActivate: [AuthGuard] },
  { path: 'inventory/warehouse-master/new-warehouse/:ID', component: NewWarehouseComponent, canActivate: [AuthGuard] },
  { path: 'inventory/opening-stock', component: OpeningStockComponent, canActivate: [AuthGuard] },
  { path: 'inventory/opening-stock/new-opening-stock', component: NewOpeningStockComponent, canActivate: [AuthGuard] },
  { path: 'inventory/opening-stock/new-opening-stock/:ID', component: NewOpeningStockComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-ledger', component: StockLedgerComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-requisition', component: PurchaseRequisitionComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-requisition/new-pr', component: NewPRComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-requisition/new-pr/:ID', component: NewPRComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-order', component: PurchaseOrderComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-order/new-po', component: NewPOComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-order/new-po/:ID', component: NewPOComponent, canActivate: [AuthGuard] },
  { path: 'inventory/goods-receipt', component: GoodsReceiptComponent, canActivate: [AuthGuard] },
  { path: 'inventory/goods-receipt/new-grn', component: NewGRNComponent, canActivate: [AuthGuard] },
  { path: 'inventory/goods-receipt/new-grn/:ID', component: NewGRNComponent, canActivate: [AuthGuard] },
  { path: 'inventory/goods-receipt/serial-entry', component: GrnSerialEntryComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-return', component: PurchaseReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-return/new-return', component: NewReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/purchase-return/new-return/:ID', component: NewReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue', component: StockIssueComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue/new-stock-issue', component: NewStockIssueComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue/new-stock-issue/:ID', component: NewStockIssueComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue-return', component: StockIssueReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue-return/new-stock-issue-return', component: NewStockIssueReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-issue-return/new-stock-issue-return/:ID', component: NewStockIssueReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-transfer', component: StockTransferComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-transfer/new-stock-transfer', component: NewStockTransferComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-transfer/new-stock-transfer/:ID', component: NewStockTransferComponent, canActivate: [AuthGuard] },
  { path: 'inventory/branch-stock-request',             component: BranchStockRequestComponent, canActivate: [AuthGuard] },
  { path: 'inventory/branch-stock-request/new-bsr',     component: NewBSRComponent,             canActivate: [AuthGuard] },
  { path: 'inventory/branch-stock-request/new-bsr/:ID', component: NewBSRComponent,             canActivate: [AuthGuard] },
  { path: 'inventory/stock-adjustment', component: StockAdjustmentComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-adjustment/new-stock-adjustment', component: NewStockAdjustmentComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-adjustment/new-stock-adjustment/:ID', component: NewStockAdjustmentComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-damage-loss', component: StockDamageLossComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-damage-loss/new-stock-damage-loss', component: NewStockDamageLossComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-damage-loss/new-stock-damage-loss/:ID', component: NewStockDamageLossComponent, canActivate: [AuthGuard] },
  { path: 'inventory/employee-item-holding', component: EmployeeItemHoldingComponent, canActivate: [AuthGuard] },
  { path: 'inventory/stock-balance-summary', component: StockBalanceSummaryComponent, canActivate: [AuthGuard] },
  { path: 'inventory/employee-issue-register', component: EmployeeIssueRegisterComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-allocation', component: AssetAllocationComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-transfer', component: AssetTransferComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-return', component: AssetReturnComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-maintenance', component: AssetMaintenanceComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-damage', component: AssetDamageComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-disposal', component: AssetDisposalComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-disposal/:ID', component: AssetDisposalComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-movement-history/:assetID', component: AssetMovementHistoryComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-location', component: AssetLocationComponent, canActivate: [AuthGuard] },
  { path: 'inventory/asset-location/:assetID', component: AssetLocationComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-ledger-report', component: StockLedgerReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/current-stock-report', component: CurrentStockReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-movement-report', component: StockMovementReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-in-grn-report', component: StockInGRNReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-issue-list-report', component: StockIssueListReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/item-category-stock-report', component: ItemCategoryStockReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/warehouse-stock-report', component: WarehouseStockReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/supplier-purchase-report', component: SupplierPurchaseReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/low-stock-report', component: LowStockReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-transfer-report', component: StockTransferReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/stock-adj-damage-loss-report', component: StockAdjDamageLossReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/purchase-issue-return-report', component: PurchaseIssueReturnReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/inventory-valuation-report', component: InventoryValuationReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/branch-asset-report', component: BranchAssetReportComponent, canActivate: [AuthGuard] },
  { path: 'inventory/report/asset-movement-report', component: AssetMovementReportComponent, canActivate: [AuthGuard] },



  //payroll report module

  { path: 'report/payroll/monthly-advance-report', component: MonthlyAdvanceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/pay-sheet-report', component: PaySheetComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/yearly-pay-sheet-report', component: YearlyPaySheetComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/pay-history-report', component: PayHistoryComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/payslip-report', component: PayslipReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/payslip2-report', component: Payslip2ReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/payslip3-report', component: Payslip3ReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/income-tax-report', component: IncomeTaxFormComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/leave-register-report', component: LeaveRegisterReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/leave-application-report', component: LeaveApplicationFormComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/netpay-report', component: NetpayReportsComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/misc-transaction-report', component: MiscTransactionReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/check-role-report', component: CheckroleReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/loan-ledger-report', component: LoanLedgerReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/epf-statement-report', component: EpfStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/socso-statement-report', component: SocsoStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/sip-statement-report', component: SipStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/bank-salary-report', component: BankSalaryStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/bank-salary2-report', component: BankSalaryStatement2ReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/list-summary-report', component: ListSummaryReportComponent, canActivate: [AuthGuard] },



  //compliance report module

  { path: 'report/payroll/client-compliance-report', component: ClientComplianceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/esi-statement-report', component: EsiStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/professional-tax-statement-report', component: ProfessionalTaxStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/non-compliance-report', component: NonComplianceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/payroll/pf-statement-report', component: PfStatementReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/gst-statement-report', component: GstStatementReportComponent, canActivate: [AuthGuard] },



  //finance report module

  { path: 'report/finance/invoice-report', component: InvoiceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/print-indian-invoice', component: PrintIndianInvoiceComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/payment-voucher-summary-report', component: PaymentVoucherSummaryComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/receipt-voucher-summary-report', component: ReceiptVoucherSummaryComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/branch-transactions-report', component: BranchTransactionsComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/branch-collections-report', component: BranchCollectionsComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/branch-payment-summary-report', component: BranchPaymentSummaryComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/cheque-status-report', component: ChequeStatusReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/credit-note-summary-report', component: CreditNoteSummaryComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/credit-note-report', component: CreditNoteReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/debit-note-report', component: DebitNoteReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/profit-and-loss-report', component: ProfitAndLossComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/separated-profit-loss-report', component: SeparatedProfitLossComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/invoice-collection-status-report', component: InvoiceCollectionStatusReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/monthly-invoice-status', component: MonthlyInvoiceStatusComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/deleted-invoice-details', component: DeletedInvoiceDetailsComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/sales-invoice-collection-report', component: SalesInvoiceCollectionReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/sales-invoice-report', component: SalesInvoiceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/client-statement', component: ClientStatementComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/supplier-statement', component: SupplierStatementComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/invoice-ageing', component: InvoiceAgeingComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/payment-due-list', component: PaymentDueListComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/print-invoice-computer-generated', component: PrintInvoiceComputerGeneratedComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/print-voucher-report', component: PrintVoucherReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/receipt-voucher-report', component: ReceiptVoucherReportComponent, canActivate: [AuthGuard] },

  { path: 'report/finance/tds-report', component: TdsReportComponent, canActivate: [AuthGuard] },



  //Accounting report module

  { path: 'accounting/acc-gl-data-list', component: AccGlDataListComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/balance-sheet', component: BalanceSheetReportComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/trail-balance', component: TrailBalanceReportComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/accounting-profit-and-loss', component: AccountingProfitAndLossComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/profit-and-loss-without-contra', component: ProfitAndLossWithoutContraComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/pl-year-report', component: PlYearReportComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/bank-reconciliation', component: BankReconciliationReportComponent, canActivate: [AuthGuard] },

  { path: 'report/accounting/general-ledger', component: GeneralLedgerReportComponent, canActivate: [AuthGuard] },



  //Compliance report module

  { path: 'report/compliance/client-compliance-report', component: ClientComplianceReportComponent, canActivate: [AuthGuard] },





  // Approvals & Notifications (from FWG-Malasiya)
  { path: 'administration/approval-setup', component: ApprovalSetupComponent, canActivate: [AuthGuard] },
  { path: 'administration/pending-approvals', component: PendingApprovalsComponent, canActivate: [AuthGuard] },
  { path: 'administration/approval-history',  component: ApprovalHistoryComponent,  canActivate: [AuthGuard] },
  { path: 'administration/notifications',     component: NotificationListComponent,  canActivate: [AuthGuard] },
  { path: 'administration/active-users',      component: ActiveUsersComponent,       canActivate: [AuthGuard] },

  { path: '**', redirectTo: 'login' }

];



@NgModule({

  imports: [RouterModule.forChild(routes)],

  exports: [RouterModule]

})

export class AdminLayoutRoutingModule {

}

  
