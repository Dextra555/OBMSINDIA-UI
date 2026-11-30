import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NavigationEnd, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { DatasharingService } from 'src/app/service/datasharing.service';
import { MastermoduleService } from 'src/app/service/mastermodule.service';
import { UserAccessModel } from 'src/app/model/userAccesModel';
import * as XLSX from 'xlsx';

export type GSTMode = 'in' | 'out' | 'payroll' | 'all';

@Component({
  selector: 'app-gst-statement-report',
  templateUrl: './gst-statement-report.component.html',
  styleUrls: ['./gst-statement-report.component.css']
})
export class GstStatementReportComponent implements OnInit {

  frm!: FormGroup;
  currentUser: string = '';
  branchList: any[] = [];
  clientList: any[] = [];
  dataSource: any[] = [];
  rateSummary: any[] = [];

  // ── Pagination ────────────────────────────────────────────────────────────
  pageSize:  number = 10;
  pageIndex: number = 0;

  get pagedData(): any[] {
    const start = this.pageIndex * this.pageSize;
    return this.dataSource.slice(start, start + this.pageSize);
  }
  get totalPages(): number {
    return Math.ceil(this.dataSource.length / this.pageSize);
  }
  get startRow(): number { return this.pageIndex * this.pageSize + 1; }
  get endRow():   number { return Math.min((this.pageIndex + 1) * this.pageSize, this.dataSource.length); }

  goFirst()    { this.pageIndex = 0; }
  goPrev()     { if (this.pageIndex > 0) this.pageIndex--; }
  goNext()     { if (this.pageIndex < this.totalPages - 1) this.pageIndex++; }
  goLast()     { this.pageIndex = Math.max(0, this.totalPages - 1); }
  changePageSize(size: number) { this.pageSize = size; this.pageIndex = 0; }

  mode: GSTMode = 'in';

  // ── Column sets per mode ──────────────────────────────────────────────────
  columnsIn: string[] = [
    'SNo', 'InvoiceDate', 'GstPaidDate', 'InvoiceNo', 'ClientName', 'ClientGSTIN',
    'ClientState', 'TaxableAmount', 'GSTRate', 'SupplyType',
    'CGST', 'SGST', 'IGST', 'TotalGST', 'TotalAmount'
  ];
  columnsOut: string[] = [
    'SNo', 'InvoiceDate', 'InvoiceNo', 'SupplierName', 'GSTNo', 'PanNo', 'Branch',
    'InvoiceTotal', 'GSTRate', 'SupplyType',
    'CGST', 'SGST', 'IGST', 'TotalGST', 'TDSAmount', 'NetPayable'
  ];
  columnsPayroll: string[] = [
    'SNo', 'Period', 'EmpCode', 'EmpName', 'Branch', 'GrossPay', 'PTax'
  ];
  columnsAll: string[] = [
    'SNo', 'InvoiceDate', 'InvoiceNo', 'PartyName',
    'TaxableAmount', 'GSTRate', 'SupplyType',
    'CGST', 'SGST', 'IGST', 'TotalGST', 'GrandTotal'
  ];

  get displayedColumns(): string[] {
    if (this.mode === 'out')     return this.columnsOut;
    if (this.mode === 'payroll') return this.columnsPayroll;
    if (this.mode === 'all')     return this.columnsAll;
    return this.columnsIn;
  }

  // ── Totals ────────────────────────────────────────────────────────────────
  // IN
  totalTaxable:  number = 0;
  totalCGST:     number = 0;
  totalSGST:     number = 0;
  totalIGST:     number = 0;
  totalGST:      number = 0;
  grandTotal:    number = 0;
  // OUT
  totalInvoiceTotal: number = 0;
  totalOutGST:       number = 0;
  totalOutCGST:      number = 0;
  totalOutSGST:      number = 0;
  totalOutIGST:      number = 0;
  totalOutTDS:       number = 0;
  totalOutNetPayable:number = 0;
  // PAYROLL
  totalGrossPay:  number = 0;
  totalPTax:      number = 0;
  // ALL (combined In + Out)
  totalAllTaxable: number = 0;
  totalAllCGST:    number = 0;
  totalAllSGST:    number = 0;
  totalAllIGST:    number = 0;
  totalAllGST:     number = 0;
  totalAllGrand:   number = 0;
  // ALL — split by direction for GST Monthly Calculation Summary
  outGSTIGST:  number = 0;
  outGSTCGST:  number = 0;
  outGSTSGST:  number = 0;
  outGSTTotal: number = 0;
  inGSTIGST:   number = 0;
  inGSTCGST:   number = 0;
  inGSTSGST:   number = 0;
  inGSTTotal:  number = 0;
  netGSTIGST:  number = 0;
  netGSTCGST:  number = 0;
  netGSTSGST:  number = 0;
  netGSTTotal: number = 0;

  userAccessModel!: UserAccessModel;
  warningMessage: string = '';
  errorMessage:   string = '';
  showLoadingSpinner: boolean = false;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private _masterService: MastermoduleService,
    private _dataService: DatasharingService,
    private router: Router
  ) {
    this.frm = this.fb.group({
      Branch:    [''],
      Client:    [''],
      StartDate: ['', Validators.required],
      EndDate:   ['', Validators.required],
    });

    this.userAccessModel = {
      readAccess:   false,
      updateAccess: false,
      deleteAccess: false,
      createAccess: false,
    };
  }

  ngOnInit(): void {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this._dataService.scrollToTop();
      }
    });

    this.currentUser = sessionStorage.getItem('username')!;
    if (!this.currentUser) {
      this._dataService.getUsername().subscribe(u => { this.currentUser = u; });
    }
    this.getUserAccessRights(this.currentUser, 'GST Statement Report');
  }

  // ── Access rights ─────────────────────────────────────────────────────────
  getUserAccessRights(userName: string, screenName: string) {
    this.showLoadingSpinner = true;
    this._masterService.getUserAccessRights(userName, screenName).subscribe(
      data => {
        if (data) {
          this.userAccessModel.readAccess   = data.Read;
          this.userAccessModel.deleteAccess = data.Delete;
          this.userAccessModel.updateAccess = data.Update;
          this.userAccessModel.createAccess = data.Create;

          if (this.userAccessModel.readAccess || this.currentUser === 'superadmin' || this.currentUser === 'admin') {
            this.warningMessage = '';
            this._masterService.GetBranchListByUserName(this.currentUser).subscribe((d: any) => {
              this.branchList = d;
            });
          } else {
            this.warningMessage = `Dear <B>${this.currentUser}</B>, <br>
              You do not have permissions to view this page. <br>
              If you feel you should have access, please contact your administrator.`;
          }
        }
        this.hideSpinner();
      },
      error => { this.handleErrors(error); }
    );
  }

  // ── Mode change ───────────────────────────────────────────────────────────
  onModeChange(newMode: GSTMode) {
    this.mode = newMode;
    this.dataSource  = [];
    this.rateSummary = [];
    this.errorMessage = '';
    this.pageIndex = 0;
    this.resetTotals();
    if (newMode !== 'in') {
      this.clientList = [];
      this.frm.patchValue({ Client: '' });
    }
  }

  // ── Branch change ─────────────────────────────────────────────────────────
  branchChange(branchCode: string) {
    this.clientList = [];
    this.frm.patchValue({ Client: '' });
    if (branchCode && this.mode === 'in') {
      this._masterService.getClientMsterListByBranch(branchCode).subscribe((d: any) => {
        this.clientList = d;
      });
    }
  }

  // ── Search ────────────────────────────────────────────────────────────────
  onSearch() {
    if (this.frm.invalid) { return; }

    this.showLoadingSpinner = true;
    this.errorMessage  = '';
    this.dataSource    = [];
    this.rateSummary   = [];
    this.pageIndex     = 0;
    this.resetTotals();

    const startDate = this.returnDate(this.frm.get('StartDate')?.value);
    const endDate   = this.returnDate(this.frm.get('EndDate')?.value);
    const branch    = this.frm.get('Branch')?.value || '';
    const client    = this.frm.get('Client')?.value || '';

    const params = { Parameters: { fromDate: startDate, toDate: endDate, branch, client } };

    if (this.mode === 'in') {
      this.http.post<any>(`${this._masterService.apiUrl}ComplianceReport/GetGSTStatement`, params).subscribe({
        next: data => {
          const rows: any[] = data?.rows || [];
          rows.forEach((r: any) => {
            const snapped = this.snapToGSTSlab(Number(r.gstRate) || 0);
            const half = snapped / 2;
            r.gstRateDisplay = r.isIntraState
              ? `${half}% + ${half}%`
              : `${snapped}%`;
          });
          this.dataSource  = rows;
          this.rateSummary = data?.totals?.RateSummary || [];
          this.calcTotalsIn();
          this.hideSpinner();
        },
        error: err => { this.handleErrors(err); }
      });
    } else if (this.mode === 'out') {
      this.http.post<any>(`${this._masterService.apiUrl}ComplianceReport/GetOutGSTReport`, params).subscribe({
        next: data => {
          this.dataSource = data?.rows || [];
          this.calcTotalsOut();
          this.hideSpinner();
        },
        error: err => { this.handleErrors(err); }
      });
    } else if (this.mode === 'all') {
      const inReq$  = this.http.post<any>(`${this._masterService.apiUrl}ComplianceReport/GetGSTStatement`,  params);
      const outReq$ = this.http.post<any>(`${this._masterService.apiUrl}ComplianceReport/GetOutGSTReport`, params);
      Promise.all([inReq$.toPromise(), outReq$.toPromise()]).then(([inData, outData]) => {
        const inRows: any[] = (inData?.rows || []).map((r: any) => ({
          direction:      'IN',
          invoiceDate:    r.invoiceDate,
          invoiceNo:      r.invoiceNo,
          partyName:      r.clientName,
          taxableAmount:  Number(r.taxableAmount) || 0,
          gstRateDisplay: r.gstRateDisplay || (r.gstRate + '%'),
          isIntraState:   r.isIntraState,
          cgst:           Number(r.cgst)        || 0,
          sgst:           Number(r.sgst)        || 0,
          igst:           Number(r.igst)        || 0,
          totalGST:       Number(r.totalGST)    || 0,
          grandTotal:     Number(r.totalAmount) || 0,
        }));
        const outRows: any[] = (outData?.rows || []).map((r: any) => ({
          direction:      'OUT',
          invoiceDate:    r.invoiceDate,
          invoiceNo:      r.invoiceNo,
          partyName:      r.supplierName,
          taxableAmount:  Number(r.invoiceTotal) || 0,
          gstRateDisplay: r.gstRateDisplay || (r.gstRate + '%'),
          isIntraState:   r.isIntraState,
          cgst:           Number(r.cgstAmount)  || 0,
          sgst:           Number(r.sgstAmount)  || 0,
          igst:           Number(r.igstAmount)  || 0,
          totalGST:       Number(r.totalGST)    || 0,
          grandTotal:     (Number(r.invoiceTotal) || 0) + (Number(r.totalGST) || 0),
        }));
        this.dataSource = [...inRows, ...outRows];
        this.calcTotalsAll(inData?.totals, outData?.totals);
        this.hideSpinner();
      }).catch(err => { this.handleErrors(err); });
    } else {
      this.http.post<any>(`${this._masterService.apiUrl}ComplianceReport/GetPayrollGSTReport`, params).subscribe({
        next: data => {
          this.dataSource = data?.rows || [];
          this.calcTotalsPayroll();
          this.hideSpinner();
        },
        error: err => { this.handleErrors(err); }
      });
    }
  }

  // ── Totals ────────────────────────────────────────────────────────────────
  resetTotals() {
    this.totalTaxable     = 0; this.totalCGST    = 0; this.totalSGST  = 0;
    this.totalIGST        = 0; this.totalGST     = 0; this.grandTotal = 0;
    this.totalInvoiceTotal = 0; this.totalOutGST = 0;
    this.totalOutCGST = 0; this.totalOutSGST = 0; this.totalOutIGST = 0;
    this.totalOutTDS = 0; this.totalOutNetPayable = 0;
    this.totalGrossPay    = 0; this.totalPTax    = 0;
    this.totalAllTaxable  = 0; this.totalAllCGST = 0; this.totalAllSGST = 0;
    this.totalAllIGST     = 0; this.totalAllGST  = 0; this.totalAllGrand = 0;
    this.outGSTIGST = 0; this.outGSTCGST = 0; this.outGSTSGST = 0; this.outGSTTotal = 0;
    this.inGSTIGST  = 0; this.inGSTCGST  = 0; this.inGSTSGST  = 0; this.inGSTTotal  = 0;
    this.netGSTIGST = 0; this.netGSTCGST = 0; this.netGSTSGST = 0; this.netGSTTotal = 0;
  }

  calcTotalsIn() {
    this.totalTaxable = this.dataSource.reduce((s, r) => s + (Number(r.taxableAmount) || 0), 0);
    this.totalCGST    = this.dataSource.reduce((s, r) => s + (Number(r.cgst)          || 0), 0);
    this.totalSGST    = this.dataSource.reduce((s, r) => s + (Number(r.sgst)          || 0), 0);
    this.totalIGST    = this.dataSource.reduce((s, r) => s + (Number(r.igst)          || 0), 0);
    this.totalGST     = this.dataSource.reduce((s, r) => s + (Number(r.totalGST)      || 0), 0);
    this.grandTotal   = this.dataSource.reduce((s, r) => s + (Number(r.totalAmount)   || 0), 0);
  }

  calcTotalsOut() {
    this.totalInvoiceTotal  = this.dataSource.reduce((s, r) => s + (Number(r.invoiceTotal)  || 0), 0);
    this.totalOutCGST       = this.dataSource.reduce((s, r) => s + (Number(r.cgstAmount)    || 0), 0);
    this.totalOutSGST       = this.dataSource.reduce((s, r) => s + (Number(r.sgstAmount)    || 0), 0);
    this.totalOutIGST       = this.dataSource.reduce((s, r) => s + (Number(r.igstAmount)    || 0), 0);
    this.totalOutGST        = this.dataSource.reduce((s, r) => s + (Number(r.totalGST)      || 0), 0);
    this.totalOutTDS        = this.dataSource.reduce((s, r) => s + (Number(r.tdsAmount)     || 0), 0);
    this.totalOutNetPayable = this.dataSource.reduce((s, r) => s + (Number(r.netPayable)    || 0), 0);
  }

  calcTotalsPayroll() {
    this.totalGrossPay = this.dataSource.reduce((s, r) => s + (Number(r.grossPay) || 0), 0);
    this.totalPTax     = this.dataSource.reduce((s, r) => s + (Number(r.ptax)     || 0), 0);
  }

  calcTotalsAll(inTotals?: any, outTotals?: any) {
    const r2 = (v: number) => Math.round(v);

    // ── Combined table totals (all rows) ─────────────────────────────────────
    this.totalAllTaxable = r2((Number(inTotals?.GrandTaxable)      || 0)
                            + (Number(outTotals?.GrandInvoiceTotal) || 0));
    this.totalAllCGST    = r2((Number(inTotals?.GrandCGST)    || 0) + (Number(outTotals?.GrandCGST)  || 0));
    this.totalAllSGST    = r2((Number(inTotals?.GrandSGST)    || 0) + (Number(outTotals?.GrandSGST)  || 0));
    this.totalAllIGST    = r2((Number(inTotals?.GrandIGST)    || 0) + (Number(outTotals?.GrandIGST)  || 0));
    this.totalAllGST     = r2((Number(inTotals?.GrandTotalGST)|| 0) + (Number(outTotals?.GrandGST)   || 0));
    this.totalAllGrand   = r2((Number(inTotals?.GrandTotal)       || 0)
                            + (Number(outTotals?.GrandInvoiceTotal)|| 0)
                            + (Number(outTotals?.GrandGST)         || 0));

    // ── GST Monthly Calculation Summary ──────────────────────────────────────
    // Output GST = Client GST Collected (IN invoices → inTotals)
    // Input GST  = Supplier GST Paid    (OUT invoices → outTotals)
    this.outGSTIGST  = r2(Number(inTotals?.GrandIGST)    || 0);
    this.outGSTCGST  = r2(Number(inTotals?.GrandCGST)    || 0);
    this.outGSTSGST  = r2(Number(inTotals?.GrandSGST)    || 0);
    this.outGSTTotal = r2(Number(inTotals?.GrandTotalGST) || 0);

    this.inGSTIGST  = r2(Number(outTotals?.GrandIGST) || 0);
    this.inGSTCGST  = r2(Number(outTotals?.GrandCGST) || 0);
    this.inGSTSGST  = r2(Number(outTotals?.GrandSGST) || 0);
    this.inGSTTotal = r2(Number(outTotals?.GrandGST)  || 0);

    this.netGSTIGST  = r2(this.outGSTIGST  - this.inGSTIGST);
    this.netGSTCGST  = r2(this.outGSTCGST  - this.inGSTCGST);
    this.netGSTSGST  = r2(this.outGSTSGST  - this.inGSTSGST);
    this.netGSTTotal = r2(this.outGSTTotal  - this.inGSTTotal);
  }

  // ── Export ────────────────────────────────────────────────────────────────
  exportToExcel() {
    if (!this.dataSource?.length) { return; }

    let exportData: any[] = [];
    let sheetName: string = 'GST Report';
    let fileName:  string = 'GST_Report.xlsx';

    if (this.mode === 'in') {
      sheetName  = 'GST In Report';
      fileName   = 'GST_In_Report.xlsx';
      exportData = this.dataSource.map((r: any, i: number) => ({
        'S.No':              i + 1,
        'Invoice No':        r.invoiceNo,
        'Invoice Date':      r.invoiceDate,
        'GST Paid Period':   r.gstPaidDate || '',
        'Client Name':       r.clientName,
        'Client GSTIN':      r.clientGSTIN,
        'Client State':      r.clientState,
        'Taxable Amount':    Number(r.taxableAmount) || 0,
        'GST Rate (%)':      r.gstRateDisplay || (r.gstRate + '%'),
        'CGST':              Number(r.cgst)        || 0,
        'SGST':              Number(r.sgst)        || 0,
        'IGST':              Number(r.igst)        || 0,
        'Total GST':         Number(r.totalGST)    || 0,
        'Total Amount':      Number(r.totalAmount) || 0,
        'Supply Type':       r.isIntraState ? 'Intra-State' : 'Inter-State',
      }));
      exportData.push({
        'S.No': '', 'Invoice No': '', 'Invoice Date': '', 'GST Paid Period': '', 'Client Name': 'TOTAL',
        'Client GSTIN': '', 'Client State': '',
        'Taxable Amount': this.totalTaxable,
        'GST Rate (%)': '', 'CGST': this.totalCGST, 'SGST': this.totalSGST,
        'IGST': this.totalIGST, 'Total GST': this.totalGST,
        'Total Amount': this.grandTotal, 'Supply Type': ''
      });
    } else if (this.mode === 'out') {
      sheetName  = 'GST Out Report';
      fileName   = 'GST_Out_Report.xlsx';
      exportData = this.dataSource.map((r: any, i: number) => ({
        'S.No':           i + 1,
        'Invoice Date':   r.invoiceDate,
        'Invoice No':     r.invoiceNo,
        'Branch':         r.branch,
        'Supplier':       r.supplierName,
        'Invoice Total':  Number(r.invoiceTotal)   || 0,
        'Type':           r.transactionType,
        'CGST %':         Number(r.cgstPercentage) || 0,
        'CGST Amount':    Number(r.cgstAmount)     || 0,
        'SGST %':         Number(r.sgstPercentage) || 0,
        'SGST Amount':    Number(r.sgstAmount)     || 0,
        'IGST %':         Number(r.igstPercentage) || 0,
        'IGST Amount':    Number(r.igstAmount)     || 0,
        'Total GST':      Number(r.totalGST)       || 0,
        'TDS Amount':     Number(r.tdsAmount)      || 0,
        'Net Payable':    Number(r.netPayable)     || 0,
      }));
      exportData.push({
        'S.No': '', 'Invoice Date': '', 'Invoice No': '', 'Branch': '', 'Supplier': 'TOTAL',
        'Invoice Total': this.totalInvoiceTotal,
        'Type': '',
        'CGST %': '', 'CGST Amount': this.totalOutCGST,
        'SGST %': '', 'SGST Amount': this.totalOutSGST,
        'IGST %': '', 'IGST Amount': this.totalOutIGST,
        'Total GST': this.totalOutGST,
        'TDS Amount': this.totalOutTDS,
        'Net Payable': this.totalOutNetPayable
      });
    } else if (this.mode === 'all') {
      sheetName  = 'GST All Report';
      fileName   = 'GST_All_Report.xlsx';
      exportData = this.dataSource.map((r: any, i: number) => ({
        'S.No':           i + 1,
        'Invoice Date':   r.invoiceDate,
        'Invoice No':     r.invoiceNo,
        'Party Name':     r.partyName,
        'Taxable Amount': Number(r.taxableAmount) || 0,
        'GST Rate':       r.gstRateDisplay,
        'Supply Type':    r.isIntraState ? 'Intra-State' : 'Inter-State',
        'CGST':           Number(r.cgst)       || 0,
        'SGST':           Number(r.sgst)       || 0,
        'IGST':           Number(r.igst)       || 0,
        'Total GST':      Number(r.totalGST)   || 0,
        'Grand Total':    Number(r.grandTotal) || 0,
      }));
      exportData.push({
        'S.No': '', 'Invoice Date': '', 'Invoice No': '', 'Party Name': 'TOTAL',
        'Taxable Amount': this.totalAllTaxable,
        'GST Rate': '', 'Supply Type': '',
        'CGST': this.totalAllCGST, 'SGST': this.totalAllSGST,
        'IGST': this.totalAllIGST, 'Total GST': this.totalAllGST,
        'Grand Total': this.totalAllGrand
      });

      // ── Build the sheet and append GST Monthly Calculation Summary ────────
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths (A–M)
      ws['!cols'] = [
        { wch: 6  }, // S.No
        { wch: 14 }, // Invoice Date
        { wch: 16 }, // Invoice No
        { wch: 28 }, // Party Name
        { wch: 16 }, // Taxable Amount
        { wch: 12 }, // GST Rate
        { wch: 14 }, // Supply Type
        { wch: 14 }, // CGST
        { wch: 14 }, // SGST
        { wch: 14 }, // IGST
        { wch: 14 }, // Total GST
        { wch: 16 }, // Grand Total
      ];

      // dataSource rows + 1 header + 1 totals row already written; next blank row:
      const dataRowCount = exportData.length; // includes header (row 1) written by json_to_sheet
      // json_to_sheet writes header at row 0 (Excel row 1), data from row 1 onward
      // So last written Excel row index = dataRowCount  (0-based: header=0, rows 1..dataRowCount)
      const blankRow  = dataRowCount + 1; // 0-based row index for the blank spacer
      const titleRow  = blankRow + 1;
      const headerRow = titleRow + 1;
      const outRow    = headerRow + 1;
      const inRow     = outRow + 1;
      const netRow    = inRow + 1;

      const enc = XLSX.utils.encode_cell;

      // Helper to write a cell
      const setCell = (r: number, c: number, v: any, t: string, bold = false, bg?: string) => {
        const ref = enc({ r, c });
        ws[ref] = {
          v,
          t,
          s: {
            font:      { bold },
            fill:      bg ? { fgColor: { rgb: bg }, patternType: 'solid' } : undefined,
            alignment: typeof v === 'number' ? { horizontal: 'right' } : { horizontal: 'left' },
            border: {
              top:    { style: 'thin', color: { rgb: 'BDBDBD' } },
              bottom: { style: 'thin', color: { rgb: 'BDBDBD' } },
              left:   { style: 'thin', color: { rgb: 'BDBDBD' } },
              right:  { style: 'thin', color: { rgb: 'BDBDBD' } },
            },
            numFmt: typeof v === 'number' ? '#,##0.00' : undefined,
          },
        };
      };

      // Section title spanning A
      ws[enc({ r: titleRow, c: 0 })] = { v: 'GST Monthly Calculation Summary', t: 's',
        s: { font: { bold: true, sz: 12 }, alignment: { horizontal: 'left' } } };

      // Summary header row (cols 0–4: Particulars, IGST, CGST, SGST, Total)
      const sumHdrs = ['Particulars', 'IGST (₹)', 'CGST (₹)', 'SGST (₹)', 'Total (₹)'];
      sumHdrs.forEach((h, ci) => setCell(headerRow, ci, h, 's', true, 'D9EAD3'));

      // Output GST row (IN rows = client GST collected)
      setCell(outRow, 0, 'Output GST (OUT)', 's', false);
      setCell(outRow, 1, this.outGSTIGST,  'n', false);
      setCell(outRow, 2, this.outGSTCGST,  'n', false);
      setCell(outRow, 3, this.outGSTSGST,  'n', false);
      setCell(outRow, 4, this.outGSTTotal, 'n', true);

      // Input GST row (OUT rows = supplier GST paid)
      setCell(inRow, 0, 'Less: Input GST (IN)', 's', false);
      setCell(inRow, 1, this.inGSTIGST,  'n', false);
      setCell(inRow, 2, this.inGSTCGST,  'n', false);
      setCell(inRow, 3, this.inGSTSGST,  'n', false);
      setCell(inRow, 4, this.inGSTTotal, 'n', true);

      // Net GST Payable row
      setCell(netRow, 0, 'Net GST Payable', 's', true, 'FFF2CC');
      setCell(netRow, 1, this.netGSTIGST,  'n', true, 'FFF2CC');
      setCell(netRow, 2, this.netGSTCGST,  'n', true, 'FFF2CC');
      setCell(netRow, 3, this.netGSTSGST,  'n', true, 'FFF2CC');
      setCell(netRow, 4, this.netGSTTotal, 'n', true, 'FFF2CC');

      // Update sheet range to include the new rows
      const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
      range.e.r = netRow;
      range.e.c = Math.max(range.e.c, 4);
      ws['!ref'] = XLSX.utils.encode_range(range);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      XLSX.writeFile(wb, fileName);
      return; // early return — wb already written above
    } else {
      exportData = this.dataSource.map((r: any, i: number) => ({
        'S.No':       i + 1,
        'Period':     r.period,
        'Emp Code':   r.empCode,
        'Emp Name':   r.empName,
        'Branch':     r.branch,
        'Gross Pay':  Number(r.grossPay) || 0,
        'P.Tax':      Number(r.ptax)     || 0,
      }));
      exportData.push({
        'S.No': '', 'Period': '', 'Emp Code': '', 'Emp Name': 'TOTAL', 'Branch': '',
        'Gross Pay': this.totalGrossPay, 'P.Tax': this.totalPTax
      });
    }

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
    XLSX.writeFile(wb, fileName);
  }

  onPrint() { window.print(); }

  // ── Utilities ─────────────────────────────────────────────────────────────
  snapToGSTSlab(rate: number): number {
    const slabs = [0, 5, 12, 18, 28];
    return slabs.reduce((best, slab) =>
      Math.abs(rate - slab) < Math.abs(rate - best) ? slab : best, slabs[0]);
  }

  returnDate(date?: any): string {
    const d = date ? new Date(date) : new Date();
    const y  = d.getFullYear();
    const m  = String(d.getMonth() + 1).padStart(2, '0');
    const dy = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${dy}`;
  }

  handleErrors(_error: any) {
    this.errorMessage = 'Error loading data. Please try again.';
    this.hideSpinner();
  }

  hideSpinner() { this.showLoadingSpinner = false; }
}
