import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl, SafeHtml } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { TitleCasePipe } from '@angular/common';
import * as XLSX from 'xlsx';
import { BranchModel } from 'src/app/model/branchModel';
import { UserAccessModel } from 'src/app/model/userAccesModel';
import { ClientModel } from 'src/app/model/clientModel';
import { DatasharingService } from 'src/app/service/datasharing.service';
import { MastermoduleService } from 'src/app/service/mastermodule.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-client-compliance-report',
  templateUrl: './client-compliance-report.component.html',
  styleUrls: ['./client-compliance-report.component.css']
})
export class ClientComplianceReportComponent implements OnInit {
  complianceForm!: FormGroup;
  showLoadingSpinner: boolean = false;
  branchModel!: BranchModel[];
  clientModel!: ClientModel[];
  currentUser: string = '';
  url: string = environment.baseReportUrl;
  urlSafe: SafeResourceUrl | undefined;
  currentReportHtml: SafeHtml | null = null;
  currentReportHtmlRaw: string = '';
  errorMessage: string = '';
  warningMessage: string = '';
  reportTemplates: { [key: string]: string } = {};
  userAccessModel!: UserAccessModel;
  selectedReportType: string = 'wage-register';
  complianceClients: any[] = [];
  complianceClientModel: any[] = [];

  // ── Form XXVIII per-employee navigation ──────────────────────────────────
  formXXVIIIRows: any[] = [];
  formXXVIIICurrentIndex: number = 0;
  formXXVIIISlipTemplate: string = '';
  formXXVIIIMeta: any = {};
  // ─────────────────────────────────────────────────────────────────────────
  complianceDisplayedColumns: string[] = ['sno', 'code', 'name', 'state', 'gstin', 'complianceStatus'];

  getComplianceBadgeClass(status: string): string {
    return status === 'Compliance Client' ? 'badge badge-success' : 'badge badge-danger';
  }

  getOverallComplianceStatus(element: any): string {
    const s = element.ClientComplianceStatus || 'non_compliance_client';
    return s === 'compliance_client' ? 'Compliance Client' : 'Non-Compliance Client';
  }

  // Indian compliance form types
  complianceFormTypes = [
    { value: 'form-xvii', label: 'Form XVII - Register of Wages' },
    { value: 'form-xxvi', label: 'Form XXVI - Muster Roll' },
    { value: 'form-xxvii', label: 'Form XXVII - Register of Wages' },
    { value: 'form-xxviii', label: 'Form XXVIII - Wage Slips' },
    { value: 'form-xxix', label: 'Form XXIX - Advances & Deductions' },
    { value: 'form-overtime', label: 'Overtime Register' },
    { value: 'compliance-summary', label: 'Compliance Summary Report' }
  ];

  stateList = [
    { code: 'Central', name: 'Central Rules' },
    { code: 'AP', name: 'Andhra Pradesh' }
  ];

  constructor(
    public sanitizer: DomSanitizer,
    private fb: FormBuilder,
    private _dataService: DatasharingService,
    private _masterService: MastermoduleService,
    private http: HttpClient,
    private router: Router,
    private titleCasePipe: TitleCasePipe
  ) {
    this.complianceForm = this.fb.group({
      ReportType: ['form-xvii', Validators.required],
      State: ['Central', Validators.required],
      BranchCode: ['', Validators.required],
      ClientCode: [''],
      Month: [new Date().getMonth() + 1, [Validators.required, Validators.min(1), Validators.max(12)]],
      Year: [new Date().getFullYear(), [Validators.required, Validators.min(2020), Validators.max(2030)]],
      FromDate: [null],
      ToDate: [null],
      SalaryDate: [null],
      UnitName: [''],
      PrincipalEmployer: [''],
      ContractorName: [''],
      WorkSite: [''],
      WorkSiteadresss: [''],
      ShowIndividualSlips: [false]
    });

    this.userAccessModel = {
      readAccess: false,
      updateAccess: false,
      deleteAccess: false,
      createAccess: false,
    }
  }

  ngOnInit(): void {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this._dataService.scrollToTop();
      }
    });

    this.currentUser = sessionStorage.getItem('username')!;
    if (this.currentUser == null || this.currentUser == undefined) {
      this._dataService.getUsername().subscribe((username) => {
        this.currentUser = username;
      });
    }
    this.loadComplianceReportTemplates();
    this.getUserAccessRights(this.currentUser, 'Client Compliance Report');
  }

  loadComplianceReportTemplates() {
    // Map: reportType key (used by showReport) → template file name
    const reportTypeToFile: { [key: string]: string } = {
      'form-xvii':    'form-xvii',
      'form-xxvi':    'form-xxvi',
      'form-xxvii':   'form-xxvii',
      'form-xxviii':  'form-xxviii',
      'form-xxix':    'form-xxix',
      'form-overtime':'overtime',       // key='form-overtime', file='overtime.html'
      'ap-form-xvi':  'ap-form-xvi',
      'ap-form-xvii': 'ap-form-xvii',
      'ap-form-xx':   'ap-form-xx',
      'ap-form-xxi':  'ap-form-xxi',
      'ap-form-xxii': 'ap-form-xxii',
      'ap-form-xxiii':'ap-form-xxiii',
      'ap-form-xxix': 'ap-form-xxix',
    };
    Object.entries(reportTypeToFile).forEach(([type, fileName]) => {
      const path = `assets/report-templates/client-compliance/${fileName}.html`;
      this.http.get(path, { responseType: 'text' }).subscribe(
        (htmlTemplate: string) => { this.reportTemplates[type] = htmlTemplate; },
        (error) => { console.warn(`Could not load template for ${type} (${fileName}.html)`, error); }
      );
    });
  }

  getUserAccessRights(userName: string, screenName: string) {
    this.showLoadingSpinner = true;
    this._masterService.getUserAccessRights(userName, screenName).subscribe(
      (data: any) => {
        if (data != null) {
          this.userAccessModel.readAccess = data.Read
          this.userAccessModel.deleteAccess = data.Delete;
          this.userAccessModel.updateAccess = data.Update;
          this.userAccessModel.createAccess = data.Create;
          if (this.userAccessModel.readAccess === true || this.currentUser == 'superadmin' || this.currentUser == 'admin') {
            this.warningMessage = '';
            this.getBranchMasterListByUser(this.currentUser);
          } else {
            this.warningMessage = `Dear <B>${this.currentUser}</B>, <br>
                      You do not have permissions to view this page. <br>
                      If you feel you should have access to this page, Please contact administrator. <br>
                      Thank you`;

          }
        }
        this.hideSpinner();
      },
      (error: any) => {
        this.handleErrors(error);
      }
    );
  }

  onBranchSelectionChange(event: any) {
    const branchCode = this.complianceForm.get('BranchCode')?.value;
    this.complianceForm.get('ClientCode')?.reset('');
    this.complianceClientModel = [];
    this.currentReportHtml = null;
    this.currentReportHtmlRaw = '';
    if (branchCode) {
      this.getClientListByBranch(branchCode);
    }
  }

  loadComplianceClients(branchCode: string) {
    this._masterService.getClientMsterListByBranch(branchCode).subscribe(
      (data: ClientModel[]) => {
        this.complianceClients = data;
        this.complianceClientModel = data.filter(c => c.Status !== 'Inactive');
      },
      (error: any) => {
        this.handleErrors(error);
      }
    );
  }

  getClientListByBranch(branchCode: string) {
    this._masterService.getClientMsterListByBranch(branchCode).subscribe(
      (data: ClientModel[]) => {
        this.clientModel = data;
        this.complianceClients = data;
        this.complianceClientModel = data.filter(c => c.Status !== 'Inactive');
      },
      (error: any) => {
        this.handleErrors(error);
      }
    );
  }

  getBranchMasterListByUser(userName: string) {
    this.showLoadingSpinner = true;
    this._masterService.GetBranchListByUserName(userName).subscribe(
      (data: BranchModel[]) => {
        this.branchModel = data;
        this.showLoadingSpinner = false;
      },
      (error: any) => {
        this.handleErrors(error);
      }
    );
  }

  generateComplianceReport(): void {
    if (this.complianceForm.invalid) {
      this.errorMessage = 'Please fill all required fields.';
      return;
    }

    this.errorMessage = '';
    const formValues = this.complianceForm.value;
    const month = formValues.Month.toString().padStart(2, '0');
    const period = `${formValues.Year}-${month}`;

    // Build URL based on report type
    this.url = environment.baseReportUrl;

    switch (formValues.ReportType) {
      case 'form-xvii':
        this.generateFormXVIIReport(period, formValues);
        break;
      case 'form-xxvi':
        this.generateFormXXVIReport(period, formValues);
        break;
      case 'form-xxvii':
        this.generateFormXXVIIReport(period, formValues);
        break;
      case 'form-xxviii':
        this.generateFormXXVIIIReport(period, formValues);
        break;
      case 'form-xxix':
        this.generateFormXXIXReport(period, formValues);
        break;
      case 'form-overtime':
        this.generateOvertimeReport(period, formValues);
        break;
      case 'compliance-summary':
        this.generateComplianceSummaryReport(period, formValues);
        break;
      default:
        this.errorMessage = 'Invalid report type selected.';
        return;
    }

    this.urlSafe = this.sanitizer.bypassSecurityTrustResourceUrl(this.url);
  }

  private generateFormXVIIReport(period: string, formValues: any) {
    this.url += 'Compliance/FormXVIIReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&UnitName=${encodeURIComponent(formValues.UnitName || '')}`;
    this.url += `&PrincipalEmployer=${encodeURIComponent(formValues.PrincipalEmployer || '')}`;
    this.url += `&ContractorName=${encodeURIComponent(formValues.ContractorName || '')}`;
    this.url += `&WorkSite=${encodeURIComponent(formValues.WorkSite || '')}`;
    this.url += `&WorkSiteadresss=${encodeURIComponent(formValues.WorkSiteadresss || '')}`;
  }

  private generateFormXXVIReport(period: string, formValues: any) {
    this.url += 'Compliance/FormXXVIReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&PrincipalEmployer=${encodeURIComponent(formValues.PrincipalEmployer || '')}`;
    this.url += `&ContractorName=${encodeURIComponent(formValues.ContractorName || '')}`;
    this.url += `&WorkSite=${encodeURIComponent(formValues.WorkSite || '')}`;
  }

  private generateFormXXVIIReport(period: string, formValues: any) {
    this.url += 'Compliance/FormXXVIIReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&PrincipalEmployer=${encodeURIComponent(formValues.PrincipalEmployer || '')}`;
    this.url += `&ContractorName=${encodeURIComponent(formValues.ContractorName || '')}`;
    this.url += `&WorkSite=${encodeURIComponent(formValues.WorkSite || '')}`;
  }

  private generateFormXXVIIIReport(period: string, formValues: any) {
    this.url += 'Compliance/FormXXVIIIReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&ShowIndividual=${formValues.ShowIndividualSlips}`;
  }

  private generateFormXXIXReport(period: string, formValues: any) {
    this.url += 'Compliance/FormXXIXReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&PrincipalEmployer=${encodeURIComponent(formValues.PrincipalEmployer || '')}`;
    this.url += `&ContractorName=${encodeURIComponent(formValues.ContractorName || '')}`;
    this.url += `&WorkSite=${encodeURIComponent(formValues.WorkSite || '')}`;
  }

  private generateOvertimeReport(period: string, formValues: any) {
    this.url += 'Compliance/OvertimeReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
  }

  private generateComplianceSummaryReport(period: string, formValues: any) {
    this.url += 'Compliance/ComplianceSummaryReport.aspx?';
    this.url += `LoginID=${this.currentUser}`;
    this.url += `&Branch=${formValues.BranchCode}`;
    this.url += `&Client=${formValues.ClientCode || ''}`;
    this.url += `&Period=${period}`;
    this.url += `&IncludeAllForms=${formValues.ShowIndividualSlips}`;
  }

  // Helper methods for month names
  getMonthName(month: number): string {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return months[month - 1] || '';
  }

  formatReportType(reportType: string): string {
    return this.titleCasePipe.transform(reportType.split('-').join(' '));
  }

  generateExcelFileClick() {
    if (!this.currentReportHtmlRaw) {
      this.errorMessage = 'Please generate a report first before exporting.';
      return;
    }

    try {
      this.errorMessage = '';
      const parser = new DOMParser();
      const doc = parser.parseFromString(this.currentReportHtmlRaw, 'text/html');

      // ── Remove <style> and <script> tags so their text is never collected ──
      doc.querySelectorAll('style, script').forEach(el => el.remove());

      // ── Identify the main data table (report-table class) vs header tables ──
      // Header tables (like header-details) sit inside .form-header.
      // Data tables (.report-table) are the ones we export as rows.
      const allTables = Array.from(doc.querySelectorAll('table'));
      const dataTables = allTables.filter(t =>
        t.classList.contains('report-table') ||
        t.classList.contains('register-wages') ||
        t.classList.contains('overtime-table') ||
        t.closest('.form-header') === null
      ).filter(t => t.closest('.form-header') === null); // exclude tables inside header

      // Fallback: if no data table found by class, use the last table
      const exportTables = dataTables.length > 0 ? dataTables : [allTables[allTables.length - 1]];

      if (!exportTables.length) {
        this.errorMessage = 'No table found in report to export.';
        return;
      }

      // ── Collect header text from .form-header (divs only, skip inner tables) ──
      const headerRows: string[][] = [];

      const collectDivText = (el: Element): void => {
        const tag = el.tagName.toLowerCase();
        // Skip tables (header-details tables handled separately below)
        if (tag === 'table') return;
        const children = Array.from(el.children).filter(c => c.tagName.toLowerCase() !== 'table');
        if (children.length === 0) {
          const text = el.textContent?.trim();
          if (text) headerRows.push([text]);
          return;
        }
        children.forEach(child => collectDivText(child));
      };

      // Collect title lines from .form-header div children (skip inner tables)
      const formHeader = doc.querySelector('.form-header');
      if (formHeader) {
        Array.from(formHeader.children).forEach(child => {
          if (child.tagName.toLowerCase() !== 'table') {
            collectDivText(child);
          }
        });

        // Collect header-details table rows as structured rows
        const headerTable = formHeader.querySelector('table');
        if (headerTable) {
          Array.from(headerTable.querySelectorAll('tr')).forEach(tr => {
            const cells = Array.from(tr.querySelectorAll('th, td'));
            const row = cells.map(c => c.textContent?.trim() ?? '');
            if (row.some(c => c !== '')) headerRows.push(row);
          });
        }
      }

      // Collect any non-table divs between .form-header and the first export table
      let sibling = formHeader ? formHeader.nextElementSibling : doc.body.firstElementChild;
      while (sibling && !exportTables.includes(sibling as HTMLTableElement)) {
        if (sibling.tagName.toLowerCase() !== 'table') {
          collectDivText(sibling);
        }
        sibling = sibling.nextElementSibling;
      }

      // ── Build Excel workbook ──
      const workbook = XLSX.utils.book_new();

      exportTables.forEach((table, index) => {
        const wsData: string[][] = [];

        // Prepend header rows
        headerRows.forEach(row => wsData.push(row));
        if (headerRows.length > 0) wsData.push([]); // blank separator

        // Table rows → cells (thead + tbody + tfoot)
        Array.from(table.querySelectorAll('tr')).forEach(tr => {
          const cells = Array.from(tr.querySelectorAll('th, td'));
          const row = cells.map(c => c.textContent?.trim() ?? '');
          if (row.some(c => c !== '')) wsData.push(row);
        });

        const worksheet = XLSX.utils.aoa_to_sheet(wsData);
        const sheetName = exportTables.length === 1 ? 'Report' : `Report${index + 1}`;
        XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
      });

      const reportTypeLabel = this.formatReportType(this.selectedReportType).replace(/\s+/g, '_');
      const formVals = this.complianceForm.value;
      let exportMonth: number = formVals.Month;
      let exportYear: number = formVals.Year;
      if (formVals.FromDate) {
        const from = new Date(formVals.FromDate);
        exportMonth = from.getMonth() + 1;
        exportYear = from.getFullYear();
      }
      const fileName = `${reportTypeLabel}_${exportYear}_${String(exportMonth).padStart(2, '0')}.xlsx`;
      XLSX.writeFile(workbook, fileName);
    } catch (error) {
      console.error('Excel export failed', error);
      this.errorMessage = 'Failed to generate Excel. Please try again.';
    }
  }

  private getReportPrintStyles(): string {
    return `
      body { font-family: Arial, sans-serif; margin: 12px; background: #fff; color: #000; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #333; padding: 4px 6px; }
      th { background: #fff !important; color: #000 !important; font-weight: bold; }
      td { background: #fff !important; color: #000 !important; }
      @media print {
        body { margin: 8mm; }
        th { background: #fff !important; color: #000 !important; font-weight: bold; -webkit-print-color-adjust: exact; }
      }
    `;
  }

  printReport() {
    if (!this.currentReportHtmlRaw) {
      this.errorMessage = 'Please generate a report to preview before printing.';
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      this.errorMessage = 'Unable to open print preview window. Please check your popup settings.';
      return;
    }

    // Print Preview - opens a new tab with white background, no auto-print
    // User can use browser's Print button when ready
    printWindow.document.open();
    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Report Preview</title>
  <style>
    ${this.getReportPrintStyles()}
    /* Preview-specific: toolbar at top */
    #preview-toolbar {
      position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
      background: #f0f0f0; border-bottom: 1px solid #ccc;
      padding: 8px 16px; display: flex; align-items: center; gap: 12px;
    }
    #preview-toolbar button {
      padding: 6px 18px; font-size: 14px; cursor: pointer;
      border-radius: 4px; border: 1px solid #888;
    }
    #print-btn { background: #333; color: #fff; border-color: #333; }
    #close-btn { background: #fff; color: #333; }
    #report-body { margin-top: 52px; }
    @media print { #preview-toolbar { display: none !important; } #report-body { margin-top: 0; } }
  </style>
</head>
<body>
  <div id="preview-toolbar">
    <button id="print-btn" onclick="window.print()">&#128424; Print</button>
    <button id="close-btn" onclick="window.close()">&#x2715; Close</button>
    <span style="font-size:13px;color:#555;">Print Preview — Use the Print button above or browser print (Ctrl+P)</span>
  </div>
  <div id="report-body">${this.currentReportHtmlRaw}</div>
</body>
</html>`);
    printWindow.document.close();
    printWindow.focus();
  }

  printNow() {
    if (!this.currentReportHtmlRaw) {
      this.errorMessage = 'Please generate a report before printing.';
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      this.errorMessage = 'Unable to open print window. Please check your popup settings.';
      return;
    }

    printWindow.document.open();
    printWindow.document.write(`<!DOCTYPE html>
<html>
<head>
  <title>Print Report</title>
  <style>
    ${this.getReportPrintStyles()}
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>${this.currentReportHtmlRaw}</body>
</html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 500);
  }

  showReport(reportType: string) {
    if (this.complianceForm.invalid) {
      this.errorMessage = 'Please select Branch, Month and Year first.';
      return;
    }
    this.selectedReportType = reportType;
    this.errorMessage = '';
    // Reset XXVIII navigation state on every new report load
    this.formXXVIIIRows = [];
    this.formXXVIIICurrentIndex = 0;
    this.formXXVIIISlipTemplate = '';
    this.formXXVIIIMeta = {};
    const formValues = this.complianceForm.value;

    // If FromDate is set, derive Month/Year from it; otherwise fall back to the dropdowns.
    let resolvedMonth: number = formValues.Month;
    let resolvedYear: number = formValues.Year;
    if (formValues.FromDate) {
      const from = new Date(formValues.FromDate);
      resolvedMonth = from.getMonth() + 1;
      resolvedYear = from.getFullYear();
    }

    const monthName = this.getMonthName(resolvedMonth);
    const year = resolvedYear;
    const period = `${year}-${resolvedMonth.toString().padStart(2, '0')}`;

    // Build FromDate / ToDate strings for payloads that need them
    const fromDateStr = formValues.FromDate
      ? new Date(formValues.FromDate).toISOString().split('T')[0]
      : `${period}-01`;
    const lastDay = new Date(resolvedYear, resolvedMonth, 0).getDate();
    const toDateStr = formValues.ToDate
      ? new Date(formValues.ToDate).toISOString().split('T')[0]
      : `${period}-${lastDay.toString().padStart(2, '0')}`;

    const branchCode = formValues.BranchCode;
    const clientCode = formValues.ClientCode || '';

    const baseTemplate = this.reportTemplates[reportType];
    if (!baseTemplate) {
      // Map reportType keys to actual file names (some differ, e.g. 'form-overtime' → 'overtime.html')
      const templateFileMap: { [key: string]: string } = {
        'form-overtime': 'overtime',
      };
      const fileName = templateFileMap[reportType] || reportType;
      this.showLoadingSpinner = true;
      this.http.get(`assets/report-templates/client-compliance/${fileName}.html`, { responseType: 'text' }).subscribe(
        (htmlTemplate: string) => {
          this.reportTemplates[reportType] = htmlTemplate;
          this.showLoadingSpinner = false;
          this.showReport(reportType);
        },
        (error: any) => {
          this.showLoadingSpinner = false;
          this.errorMessage = `Could not load the '${this.formatReportType(reportType)}' report template. Please try again.`;
          console.error(`Could not load template for ${reportType} (${fileName}.html)`, error);
        }
      );
      return;
    }

    const payload = {
      branch: branchCode,
      client: clientCode,
      period,
      fromDate: fromDateStr,
      toDate: toDateStr,
      salaryDate: formValues.SalaryDate
        ? new Date(formValues.SalaryDate).toISOString().split('T')[0]
        : '',
      unitName: formValues.UnitName || '',
      principalEmployer: formValues.PrincipalEmployer || '',
      contractorName: formValues.ContractorName || '',
      workSite: formValues.WorkSite || '',
      workSiteadresss: formValues.WorkSiteadresss || '',
      showIndividualSlips: formValues.ShowIndividualSlips
    };

    const isAPReport = reportType.startsWith('ap-');
    this.showLoadingSpinner = true;
    const backendReportName = this.mapReportName(reportType);

    this._masterService.getComplianceReportData(backendReportName, payload).subscribe(
      (reportData: any) => {
        this.showLoadingSpinner = false;

        // Use metadata from API response; merge with any form overrides
        const apiMeta = reportData?.metadata || {};
        const isAP = (formValues.State === 'AP');
        const resolvedBranchName = this.branchModel?.find(b => b.Code === branchCode)?.Name || branchCode;
        const resolvedClientName = this.clientModel?.find(c => c.Code === clientCode)?.Name || clientCode || 'All Clients';

        // Company details (contractor = OBMS own company)
        const companyName = apiMeta['CompanyName'] || 'FREIGTWATCH G SECURITY SERVICES INDIA PVT.LTD';
        const companyAddress = apiMeta['CompanyAddress'] || 'No.397 (old no.281), Anna Salai, Precision Plaza, 1st Floor, Teynampet, Chennai - 600018';
        const companyPhone = apiMeta['CompanyPhone'] || '+91 4440050684';
        const companyEmail = apiMeta['CompanyEmail'] || 'info@fwgindia.com';
        const companyCIN = apiMeta['CompanyCIN'] || 'U74920TN2005PTC057775';

        const establishment = resolvedClientName || formValues.WorkSite || resolvedBranchName;

        const metaData = {
          ...apiMeta,
          // Company info (for form-xvii header and form-xxvii contractor address)
          CompanyName: companyName,
          CompanyAddress: companyAddress,
          CompanyPhone: companyPhone,
          CompanyEmail: companyEmail,
          CompanyCIN: companyCIN,
          // Allow form overrides
          PrincipalEmployer: formValues.PrincipalEmployer || apiMeta['PrincipalEmployer'] || (isAP ? 'Principal Employer (AP)' : resolvedClientName),
          ContractorName: formValues.ContractorName || apiMeta['ContractorName'] || companyName,
          WorkSite: formValues.WorkSite || apiMeta['WorkSite'] || (isAP ? 'Work Site (AP)' : resolvedClientName),
          WorkSiteadresss: formValues.WorkSiteadresss || apiMeta['WorkSiteadresss'] || '',
          UnitName: formValues.UnitName || apiMeta['UnitName'] || '',
          Establishment: reportType === 'form-xxviii' ? 'FREIGTWATCH G SECURITY SERVICES INDIA PVT.LTD' : establishment,
          // Overtime template needs these combined fields
          EstablishmentNameAndAddress: apiMeta['EstablishmentNameAndAddress'] || `${establishment}, ${resolvedBranchName}`,
          EmployerContractorNameAndAddress: apiMeta['EmployerContractorNameAndAddress'] || `${companyName}, ${companyAddress}`,
          // Fallbacks for templates that expect specific key names
          Branch: resolvedBranchName,
          BranchName: resolvedBranchName,
          Client: resolvedClientName,
          ClientName: resolvedClientName,
          Period: apiMeta['Period'] || `${monthName} ${year}`,
          SalaryDate: formValues.SalaryDate
            ? this.formatDDMMYYYY(new Date(formValues.SalaryDate))
            : (apiMeta['SalaryDate'] || `${monthName} ${year}`),
          WagePeriod: (() => {
            const from = formValues.FromDate ? this.formatDDMMYYYY(new Date(formValues.FromDate)) : '';
            const to = formValues.ToDate ? this.formatDDMMYYYY(new Date(formValues.ToDate)) : '';
            if (from && to) return `From: ${from} To: ${to}`;
            if (from) return `From: ${from}`;
            return apiMeta['WagePeriod'] || `From: ${monthName} ${year}`;
          })(),
          Year: year.toString(),
          Month: resolvedMonth.toString(),
          MonthName: monthName,
          DateRange: period,
          GeneratedDate: new Date().toLocaleDateString('en-IN'),
          ReportId: `RPT-${year}${String(resolvedMonth).padStart(2, '0')}-${branchCode}`
        };

        const html = this.renderReportHtml(reportType, baseTemplate, reportData, metaData);
        this.currentReportHtmlRaw = html;
        this.currentReportHtml = this.sanitizer.bypassSecurityTrustHtml(html);
      },
      (error: any) => {
        this.showLoadingSpinner = false;
        this.errorMessage = `Failed to load report data. Please check the server is running and try again.`;
        console.error('API error loading compliance report:', error);
      }
    );
  }

  // ── Form XXVIII navigation helpers ──────────────────────────────────────

  get formXXVIIITotal(): number {
    return this.formXXVIIIRows.length;
  }

  get formXXVIIICurrentName(): string {
    if (!this.formXXVIIIRows.length) return '';
    const r = this.formXXVIIIRows[this.formXXVIIICurrentIndex];
    return r?.EmployeeName || '';
  }

  formXXVIIIPrev(): void {
    if (this.formXXVIIICurrentIndex > 0) {
      this.formXXVIIICurrentIndex--;
      this.renderCurrentSlip();
    }
  }

  formXXVIIINext(): void {
    if (this.formXXVIIICurrentIndex < this.formXXVIIIRows.length - 1) {
      this.formXXVIIICurrentIndex++;
      this.renderCurrentSlip();
    }
  }

  private renderCurrentSlip(): void {
    const row = this.formXXVIIIRows[this.formXXVIIICurrentIndex];
    const html = this.populateSlipTemplate(this.formXXVIIISlipTemplate, row, this.formXXVIIIMeta, null);
    this.currentReportHtmlRaw = html;
    this.currentReportHtml = this.sanitizer.bypassSecurityTrustHtml(html);
  }

  printCurrentSlip(): void {
    if (!this.currentReportHtmlRaw) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.open();
    printWindow.document.write(`<!DOCTYPE html><html><head><title>Form XXVIII Wage Slip</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        table { width: 100%; border-collapse: collapse; }
        td { border: 1px solid #000; padding: 4px 6px; font-size: 12px; }
        @media print { body { margin: 10mm; } }
      </style>
    </head><body>${this.currentReportHtmlRaw}</body></html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); }, 400);
  }

  // ─────────────────────────────────────────────────────────────────────────

  private mapReportName(reportType: string): string {
    const nameMap: { [key: string]: string } = {
      'form-xvii': 'FormXVII',
      'form-xxvi': 'FormXXVI',
      'form-xxvii': 'FormXXVII',
      'form-xxviii': 'FormXXVIII',
      'form-xxix': 'FormXXIX',
      'form-overtime': 'OvertimeRegister',
      'overtime': 'OvertimeRegister',
      'ap-form-xvi': 'AP_FormXVI',
      'ap-form-xvii': 'AP_FormXVII',
      'ap-form-xx': 'AP_FormXX',
      'ap-form-xxi': 'AP_FormXXI',
      'ap-form-xxii': 'AP_FormXXII',
      'ap-form-xxiii': 'AP_FormXXIII',
      'ap-form-xxix': 'AP_FormXXIX'
    };
    return nameMap[reportType] || reportType;
  }

  private renderReportHtml(reportType: string, template: string, apiData: any, meta: any): string {
    let filled = template;

    const globalData = { ...meta, ...(apiData?.totals || {}) };

    // Auto-calculate missing wage totals for AP Form XVII
    if (reportType === 'ap-form-xvii') {
      if (globalData.totalPFWages === undefined) {
        globalData.totalPFWages = (globalData.totalBasic || 0) + (globalData.totalDA || 0);
      }
      if (globalData.totalESIWages === undefined) {
        globalData.totalESIWages = globalData.totalGross || 0;
      }
    }

    // Extract Form XXVIII per-employee slip template BEFORE global replacement
    let rowTemplateObj = '';
    if (reportType === 'form-xxviii') {
      const templateMatch = filled.match(/<!-- START_SINGLE_SLIP_TEMPLATE -->([\s\S]*?)<!-- END_SINGLE_SLIP_TEMPLATE -->/);
      rowTemplateObj = templateMatch ? templateMatch[1] : '';
      // Strip the marker block so global {{}} replacement never touches per-row placeholders
      filled = filled.replace(/<!-- START_SINGLE_SLIP_TEMPLATE -->[\s\S]*?<!-- END_SINGLE_SLIP_TEMPLATE -->/, '');
    }

    // Dynamic Days Headers for Form XXVI
    if (reportType === 'form-xxvi') {
      const daysCount = globalData.DaysInMonth || 31;
      globalData.DaysColspan = daysCount;
      globalData.FooterColspan = daysCount + 11;
      globalData.DaysHeaders = Array.from({ length: daysCount }, (_, i) => `<th>${i + 1}</th>`).join('');
    }

    // Replace metadata and totals using a regex that supports {{Key || Default}}
    filled = filled.replace(/{{\s*([\w]+)(?:\s*\|\|\s*['"]?([^'"}]+)['"]?)?\s*}}/g, (match, key, defaultValue) => {
      // Keep structural placeholders intact for later
      if (['DataRows', 'SummaryData', 'WageSlipsData', 'OvertimeData', 'Summary'].includes(key)) {
        return match;
      }
      if (globalData[key] !== undefined && globalData[key] !== null && globalData[key] !== '') {
        return globalData[key];
      }
      return defaultValue !== undefined ? defaultValue : '';
    });

    // Handle Form XXVIII special case
    if (reportType === 'form-xxviii') {
      const rows = this.normalizeFormXXVIIIRows(apiData, meta);

      // Store rows + template for Prev/Next navigation
      this.formXXVIIIRows = rows;
      this.formXXVIIICurrentIndex = 0;
      this.formXXVIIISlipTemplate = rowTemplateObj;
      this.formXXVIIIMeta = meta;

      // Render first slip (or empty state)
      if (rows.length > 0 && rowTemplateObj) {
        return this.populateSlipTemplate(rowTemplateObj, rows[0], meta, apiData);
      }
      return '<p style="padding:16px;color:#888;">No wage slip data found for the selected period.</p>';
    }

    // Build row HTML for all other forms
    let rowHtml = '';
    if (apiData?.rows && apiData.rows.length > 0) {
      rowHtml = apiData.rows.map((row: any, index: number) => this.buildRowHtml(reportType, row, index, globalData)).join('');
    } else {
      rowHtml = '<tr><td colspan="20" style="text-align:center;padding:10px;color:#888;">No records found for the selected period.</td></tr>';
    }

    // Replace all data placeholders (DataRows and OvertimeData both map to rowHtml)
    filled = filled.replace(/{{DataRows}}/g, rowHtml);
    filled = filled.replace(/{{OvertimeData}}/g, rowHtml);

    if (apiData?.summary) {
      filled = filled.replace(/{{Summary}}/g, apiData.summary);
    }

    return filled;
  }

  private findAmountByComponent(list: any[], key1: string, key2: string): number {
    if (!Array.isArray(list)) return 0;

    const item = list.find(x =>
      (x.label?.toLowerCase() === key1.toLowerCase() ||
        x.component?.toLowerCase() === key1.toLowerCase()) ||
      (x.label?.toLowerCase() === key2.toLowerCase() ||
        x.component?.toLowerCase() === key2.toLowerCase())
    );

    return item ? (item.amount || 0) : 0;
  }

  private normalizeFormXXVIIIRows(apiData: any, meta: any): any[] {
    if (!apiData?.rows) return [];

    return apiData.rows.map((row: any) => ({
      EmployeeName:  row.EmployeeName  || row.name         || '',
      EmployeeCode:  row.EmployeeCode  || row.empId         || '',
      Designation:   row.Designation   || row.designation   || '',
      FatherName:    row.FatherName    || row.fatherName    || '',
      UAN:           row.UAN           || row.uan           || 'NA',
      BankName:      row.BankName      || row.bankName      || 'NA',
      AccountNo:     row.AccountNo     || row.bankAccount   || 'NA',
      IFSCCode:      row.IFSCCode      || row.bankIfsc      || 'NA',
      DateJoined:    row.DateJoined    || row.dateJoined    || '',
      WagePeriod:    meta?.WagePeriod  || row.WagePeriod    || row.wagePeriod    || meta?.Period || '',
      // Earnings from Commercial Breakdown
      Basic:         row.Basic         || row.basic         || 0,
      DA:            row.DA            || row.da            || 0,
      HRA:           row.HRA           || row.hra           || 0,
      Others:        row.Others        || row.others        || 0,
      Bonus:         row.advanceBonus  || row.Bonus         || row.bonus || 0,
      LeaveWages:    row.LeaveWages    || row.leaveWages    || 0,
      NH:            row.NH            || row.nh            || 0,
      OT:            row.OT            || row.ot            || 0,
      OTAmount:      row.OTAmount      || row.otAmount      || 0,
      Gross:         row.Gross         || row.gross         || 0,
      // Commercial Breakdown percentages
      cbHraPercentage:     row.cbHraPercentage     || 0,
      cbLeavesPercentage:  row.cbLeavesPercentage  || 0,
      cbNHPercentage:      row.cbNHPercentage       || 0,
      cbAdvancePercentage: row.cbAdvancePercentage  || 0,
      cbBonusPercentage:   row.cbBonusPercentage    || 0,
      cbPFPercentage:      row.cbPFPercentage       || 0,
      cbESIPercentage:     row.cbESIPercentage      || 0,
      cbOthersPercentage:  row.cbOthersPercentage   || 0,
      // Deductions
      PF:        row.PF        || row.pf        || 0,
      ESI:       row.ESI       || row.esi       || 0,
      PT:        row.PT        || row.pt        || 0,
      TDS:       row.TDS       || row.tds       || 0,
      AdvanceDed: row.AdvanceDed || row.advance  || row.advanceDed || 0,
      OtherDed:  row.OtherDed  || row.otherDed  || 0,
      TotalDed:  row.TotalDed  || row.totalDeductions || 0,
      Net:       row.Net       || row.net       || 0,
      DaysWorked: row.DaysWorked || row.daysWorked || 0,
      SalaryDate: meta?.SalaryDate || row.SalaryDate || ''
    }));
  }

  private buildSummaryRow(reportType: string, row: any, index: number): string {
    switch (reportType) {
      case 'form-xxviii':
        return `
          <tr>
            <td>${index + 1}</td>
            <td>${row.EmployeeName || row.name || ''}</td>
            <td>${row.Basic || row.basic || 0}</td>
            <td>${row.DA || row.da || 0}</td>
            <td>${row.HRA || row.hra || 0}</td>
            <td>${row.Bonus || row.bonus || 0}</td>
            <td>${row.Gross || row.gross || 0}</td>
            <td>${row.TotalDed || row.totalDeductions || 0}</td>
            <td>${row.Net || row.net || 0}</td>
            <td>${row.SalaryDate || ''}</td>
          </tr>
        `;
      default:
        return '';
    }
  }

  private populateSlipTemplate(template: string, row: any, meta: any, apiData: any): string {
    let filled = template;

    // Build a flat lookup: row fields take priority, meta fills anything not on the row
    const allData: { [key: string]: any } = {
      // ── Meta pass-through first (Establishment, ContractorName, Period …) ─
      ...meta,
      // ── Employee identity — overrides meta ────────────────────────────────
      EmployeeName:  row.EmployeeName  || '',
      EmployeeCode:  row.EmployeeCode  || '',
      Designation:   row.Designation   || '',
      FatherName:    row.FatherName    || '',
      UAN:           row.UAN           || 'NA',
      BankName:      row.BankName      || 'NA',
      AccountNo:     row.AccountNo     || 'NA',
      IFSCCode:      row.IFSCCode      || 'NA',
      DateJoined:    row.DateJoined    || '',
      WagePeriod:    meta?.WagePeriod  || row.WagePeriod    || meta?.Period || '',
      // ── Earnings ─────────────────────────────────────────────────────────
      Basic:         row.Basic      || 0,
      DA:            row.DA         || 0,
      HRA:           row.HRA        || 0,
      Others:        row.Others     || 0,
      Bonus:         row.Bonus      || 0,
      LeaveWages:    row.LeaveWages || 0,
      NH:            row.NH         || 0,
      OT:            row.OT         || 0,
      OTAmount:      row.OTAmount   || 0,
      Gross:         row.Gross      || 0,
      // ── Deductions ───────────────────────────────────────────────────────
      PF:            row.PF         || 0,
      ESI:           row.ESI        || 0,
      PT:            row.PT         || 0,
      TDS:           row.TDS        || 0,
      AdvanceDed:    row.AdvanceDed || 0,
      OtherDed:      row.OtherDed   || 0,
      TotalDed:      row.TotalDed   || 0,
      Net:           row.Net        || 0,
      // ── Misc ─────────────────────────────────────────────────────────────
      DaysWorked:    row.DaysWorked || 0,
      SalaryDate:    meta?.SalaryDate || row.SalaryDate || ''
      // meta already spread above — no duplicate spread needed
    };

    // Replace {{Key}} and {{Key || Default}} placeholders
    filled = filled.replace(
      /{{\s*([\w]+)(?:\s*\|\|\s*['"]?([^'"}]+)['"]?)?\s*}}/g,
      (match, key, defaultValue) => {
        if (allData[key] !== undefined && allData[key] !== null && allData[key] !== '') {
          return allData[key];
        }
        if (defaultValue !== undefined) return defaultValue;
        const textFields = ['EmployeeName', 'EmployeeCode', 'Designation', 'FatherName',
                            'UAN', 'BankName', 'AccountNo', 'IFSCCode', 'DateJoined',
                            'WagePeriod', 'SalaryDate', 'Establishment'];        return textFields.includes(key) ? 'N/A' : '0';
      }
    );

    return filled;
  }

  private buildRowHtml(reportType: string, row: any, index: number, meta?: any): string {
    switch (reportType) {
      case 'form-xvii':
        // Complete 28-column structure for Form XVII with Commercial Breakdown data
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td>${row.empId || row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td class="left-text">${row.designation || ''}</td>
          <!-- Fixed salary -->
          <td>${row.basic || 0}</td>
          <td>${row.da || 0}</td>
          <td>${row.others || 0}</td>
          <td>${row.hra || 0}</td>
          <td>${row.leaveWages || 0}</td>
          <td>${row.nh || 0}</td>
          <td>${row.advanceBonus || row.bonus || 0}</td>
          <td>${row.actualDays || row.attendance || 0}</td>
          <td>${row.fixedSalary || row.gross || 0}</td>
          <td>${row.workDays || row.attendance || 0}</td>
          <!-- Earned salary -->
          <td>${row.basic || 0}</td>
          <td>${row.da || 0}</td>
          <td>${row.others || 0}</td>
          <td>${row.hra || 0}</td>
          <td>${row.leaveWages || 0}</td>
          <td>${row.nh || 0}</td>
          <td>${row.advanceBonus || row.bonus || 0}</td>
          <td>${row.otHours || 0}</td>
          <td>${row.otAmount || 0}</td>
          <td>${row.gross || 0}</td>
          <!-- Deductions -->
          <td>${row.pf || 0}</td>
          <td>${row.esi || 0}</td>
          <td>${row.pt || 0}</td>
          <td>${row.advance || 0}</td>
          <td>${row.lwf || 0}</td>
          <td>${row.totalDeductions || row.TotalDed || 0}</td>
          <td>${row.mobile || 0}</td>
          <td>${row.arrear || 0}</td>
          <td>${row.net || 0}</td>
          <td>${row.remarks || ''}</td>
          <td>${row.signature || ''}</td>
        </tr>`;
      case 'form-xxvi':
        const daysInMonth = meta?.DaysInMonth || 31;
        const dayCells = Array.from({ length: daysInMonth }, (_, dayIndex) => {
          const value = row[`day${dayIndex + 1}`] ?? '';
          return `<td>${value}</td>`;
        }).join('');
        return `<tr><td>${row.sno || index + 1}</td><td class="left-text">${row.name || ''} (${row.empId || ''})</td><td>${row.age || ''}/${row.sex || ''}</td><td class="left-text">${row.designation || ''}</td><td class="left-text">${row.fatherName || ''}</td>${dayCells}<td>${row.daysWorked || row.attendance || 0}</td><td>${row.workerSignature || ''}</td><td>${row.reportDate || ''}</td><td>${row.submissionDate || ''}</td><td>${row.terminationDate || ''}</td><td>${row.inchargeSignature || ''}</td></tr>`;
      case 'form-xxvii':
        // 21-column structure: removed UAN No, ESI No, Basic+DA columns
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td>${row.sex || ''}</td>
          <td class="left-text">${row.designation || ''}</td>
          <td>${row.payType || 'Monthly'}</td>
          <td>${row.wagePeriod || ''}</td>
          <td>${row.totalDays || 0}</td>
          <td>${row.daysWorked || 0}</td>
          <!-- Earnings from Commercial Breakdown -->
          <td>${row.basic || 0}</td>
          <td>${row.da || 0}</td>
          <td>${row.hra || 0}</td>
          <td>${row.others || 0}</td>
          <td>${row.advanceBonus || row.bonus || 0}</td>
          <td>${row.leaveWages || 0}</td>
          <td>${row.gross || 0}</td>
          <!-- Deductions from Commercial Breakdown -->
          <td>${row.pf || 0}</td>
          <td>${row.esi || 0}</td>
          <td>${row.pt || 0}</td>
          <td>${row.advance || 0}</td>
          <td>${row.fines || 0}</td>
          <td>${row.net || 0}</td>
          <td></td>
        </tr>`;
      case 'form-xxviii':
        // This is handled separately in normalizeFormXXVIIIRows
        return '';
      case 'form-xxix':
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.advance1Amount || 0}</td>
          <td>${row.advance2Date || ''}</td>
          <td>${row.advance2Amount || 0}</td>
          <td>${row.advance3Date || ''}</td>
          <td>${row.advance3Amount || 0}</td>
          <td>${row.deduction1Date || ''}</td>
          <td>${row.deduction1Amount || 0}</td>
          <td>${row.deduction2Amount || 0}</td>
          <td>${row.fine1Date || ''}</td>
          <td>${row.fine1Amount || 0}</td>
          <td>${row.fine2Amount || 0}</td>
          <td>${row.signature || ''}</td>
        </tr>`;
      case 'form-overtime':
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.employeeName || row.name || ''}</td>
          <td class="left-text">${row.fathersName || ''}</td>
          <td>${row.sex || ''}</td>
          <td class="left-text">${row.designation || ''}</td>
          <td>${row.overtimeWorkedDate || ''}</td>
          <td>${row.totalOvertimeHours || 0}</td>
          <td>${row.normalRateOfWages || 0}</td>
          <td>${row.recoveryCompletedDate || ''}</td>
          <td>${row.overtimeRate || 0}</td>
          <td>${row.overtimeEarnings || 0}</td>
          <td>${row.overtimeWagePaidDate || ''}</td>
          <td class="left-text">${row.remarks || ''}</td>
        </tr>`;
      case 'ap-form-xvi': {
        // Exact structure: Sno | EMP ID | Name | Father's Name | Designation | Day1..31 | Total | Remarks
        const dayCells = Array.from({ length: 31 }, (_, i) => {
          const val = row[`day${i + 1}`] || '';
          return `<td>${val}</td>`;
        }).join('');
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td>${row.empId || ''}</td>
          <td class="left-text">${row.name || ''}</td>
          <td class="left-text">${row.fatherName || ''}</td>
          <td>${row.designation || ''}</td>
          ${dayCells}
          <td><strong>${row.actualDays || 0}</strong></td>
          <td>${row.remarks || ''}</td>
        </tr>`;
      }
      case 'ap-form-xvii': {
        // Exact Excel structure: Sl | EmpId | Name | Designation | Days | Unit | DailyRate | Basic | DA | Others | Bonus | Total | PF Wages | ESI Wages | PF Ded | ESIC Ded | Net | Signature | Initial
        const grossVal = row.gross || 0;
        const basicVal = row.basic || 0;
        const othersVal = row.others || 0;
        const bonusVal = row.bonus || 0;
        const daVal = Math.max(0, grossVal - basicVal - othersVal - bonusVal);
        const pfWagesVal = row.pfWages || (basicVal + daVal);
        const esiWagesVal = row.esiWages || grossVal;

        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td>${row.empId || ''}</td>
          <td class="left-text">${row.name || ''}</td>
          <td>${row.designation || ''}</td>
          <td>${row.actualDays || 0}</td>
          <td>0</td>
          <td>${basicVal}</td>
          <td>${basicVal}</td>
          <td>${daVal.toFixed(2)}</td>
          <td>${othersVal}</td>
          <td>${bonusVal}</td>
          <td>${grossVal.toFixed(2)}</td>
          <td>${pfWagesVal.toFixed(2)}</td>
          <td>${esiWagesVal.toFixed(2)}</td>
          <td>${row.pf || 0}</td>
          <td>${(row.esi || 0).toFixed(4)}</td>
          <td>${(row.net || 0).toFixed(2)}</td>
          <td></td>
          <td></td>
        </tr>`;
      }
      case 'ap-form-xx': {
        // 13-column structure from NILL RIGISTER Form XX - Register of Deductions for Damage/Loss
        // Map backend advances data to expected columns
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td class="left-text">${row.fatherName || ''}</td>
          <td>${row.designation || ''}</td>
          <td>${row.Particulars || ''}</td>
          <td>${row.advance1Date || ''}</td>
          <td>Yes</td>
          <td>Manager</td>
          <td>${row.advance1Amount || 0}</td>
          <td>1</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.remarks || ''}</td>
        </tr>`;
      }
      case 'ap-form-xxi': {
        // 12-column structure from NILL RIGISTER Form XXI - Register of Fines
        // Map backend advances data to expected columns
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td class="left-text">${row.fatherName || ''}</td>
          <td>${row.designation || ''}</td>
          <td>${row.Particulars || ''}</td>
          <td>${row.advance1Date || ''}</td>
          <td>Yes</td>
          <td>Manager</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.advance1Amount || 0}</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.remarks || ''}</td>
        </tr>`;
      }
      case 'ap-form-xxii': {
        // 11-column structure from NILL RIGISTER Form XXII - Register of Advances
        // Map backend advances data to expected columns
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.name || ''}</td>
          <td class="left-text">${row.fatherName || ''}</td>
          <td>${row.designation || ''}</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.advance1Amount || 0}</td>
          <td>${row.Particulars || ''}</td>
          <td>1</td>
          <td>${row.advance1Date || ''} - ${row.advance1Amount || 0}</td>
          <td>${row.advance1Date || ''}</td>
          <td>${row.remarks || ''}</td>
        </tr>`;
      }
      case 'ap-form-xxiii': {
        // 12-column structure from NILL RIGISTER Form XXIII - map backend property names
        return `<tr>
          <td>${row.sno || index + 1}</td>
          <td class="left-text">${row.employeeName || row.name || ''}</td>
          <td class="left-text">${row.fathersName || row.fatherName || ''}</td>
          <td>${row.sex || ''}</td>
          <td>${row.designation || ''}</td>
          <td>${row.overtimeWorkedDate || ''}</td>
          <td>${row.totalOvertimeHours || 0}</td>
          <td>${row.normalRateOfWages || 0}</td>
          <td>${row.overtimeRate || 0}</td>
          <td>${row.overtimeEarnings || 0}</td>
          <td>${row.overtimeWagePaidDate || ''}</td>
          <td class="left-text">${row.remarks || ''}</td>
        </tr>`;
      }
      case 'ap-form-xxix': {
        // Exact Form XXIX Excel layout - rendered as individual wage slip card per employee
        // Map backend PascalCase properties to frontend camelCase expectations
        const name = row.EmployeeName || row.name || '';
        const empId = row.EmployeeCode || row.empId || '';
        const designation = row.Designation || row.designation || '';
        const basic = row.Basic || row.basic || 0;
        const da = row.DA || row.da || 0;
        const hra = row.HRA || row.hra || 0;
        const others = row.Others || row.others || 0;
        const bonus = row.Bonus || row.bonus || 0;
        const ot = row.OT || row.ot || 0;
        const gross = row.Gross || row.gross || 0;
        const pf = row.PF || row.pf || 0;
        const esi = row.ESI || row.esi || 0;
        const pt = row.PT || row.pt || 0;
        const net = row.Net || row.net || 0;
        const daysWorked = row.DaysWorked || row.actualDays || 0;

        return `<div class="wage-slip-card">
          <div class="ws-title">FORM XXIX - WAGE SLIP</div>
          <div class="ws-rule">(Vide rule 78(2)(b) of the contract labour<br/>(Regulation and abolition central &amp; A.P Rules 1971))</div>
          <table class="ws-table">
            <tr><td class="label">Name &amp; Address of the Employer/Contractor:</td><td class="value" colspan="3">{{ContractorName}}</td></tr>
            <tr><td class="label">Name of the Employee:</td><td class="value"><strong>${name}</strong></td><td class="label">Designation of the Employee:</td><td class="value">${designation}</td></tr>
            <tr><td class="label">Name and Father's/Husband:</td><td class="value">${row.fatherName || ''}</td><td class="label">Nature and location of work:</td><td class="value">${designation}</td></tr>
            <tr><td class="label">For the week/Fortnight/Month ending:</td><td class="value" colspan="3">{{Period}}</td></tr>
            <tr><td class="label">1. No of Days worked:</td><td class="value">${daysWorked}</td><td class="label">2. Rate of daily wages/piece rate:</td><td class="value">${basic}</td></tr>
            <tr><td class="label">3. Gross wages payable:</td><td class="value"><strong>${(+gross).toFixed(2)}</strong></td><td></td><td></td></tr>
            <tr><td class="label" colspan="4" style="background:#d9d9d9;font-weight:bold;">4. Deduction, If any:</td></tr>
            <tr><td class="label">PF:</td><td class="value">${pf}</td><td class="label">ESIC:</td><td class="value">${(+esi).toFixed(4)}</td></tr>
            <tr><td class="label">PT:</td><td class="value">${pt}</td><td></td><td></td></tr>
            <tr><td class="label">5. Net amount of wages paid:</td><td class="value"><strong>${(+net).toFixed(4)}</strong></td><td class="label">6. Other allowance:</td><td class="value">0</td></tr>
            <tr><td class="label">7. Holidays:</td><td class="value">1</td><td class="label">8. Net amount paid:</td><td class="value"><strong>${(+net).toFixed(4)}</strong></td></tr>
          </table>
          <div class="ws-sig">
            <span>Signature of the Employee</span>
            <span>Initial of the Contractor<br/>or his representative</span>
          </div>
        </div>`;
      }
      default:
        return '';
    }

  }

  // Helper: format a Date object as DD/MM/YYYY
  private formatDDMMYYYY(date: Date): string {
    const d = String(date.getDate()).padStart(2, '0');
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
  }

  private toPascalCase(value: string): string {
    if (!value) return '';
    return value.replace(/([A-Z])/g, ' $1').split(/[_\s]+/).map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('').replace(/\s+/g, '');
  }

  private hideSpinner(): void {
    this.showLoadingSpinner = false;
  }

  private handleErrors(error: any): void {
    this.showLoadingSpinner = false;
    this.errorMessage = 'An error occurred. Please try again.';
    console.error('Error:', error);
  }
}
