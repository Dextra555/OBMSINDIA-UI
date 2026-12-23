import { AfterViewInit, Component, ViewChild, ChangeDetectorRef } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { LiveAnnouncer } from '@angular/cdk/a11y';
import { SearchPaymentsComponent } from './search-payments/search-payments.component';
import { UserAccessModel } from 'src/app/model/userAccesModel';
import { DatasharingService } from 'src/app/service/datasharing.service';
import { MastermoduleService } from 'src/app/service/mastermodule.service';
import { FinanceService } from "../../../service/finance.service";
import { BehaviorSubject, forkJoin, of, Observable } from "rxjs";
import { timeout, catchError } from "rxjs/operators";
import Swal from "sweetalert2";
import { ActivatedRoute, Router } from "@angular/router";
import { DialogConfirmationComponent } from 'src/app/components/dialog-confirmation/dialog-confirmation.component';


export interface IBranchAmount {
  ID: number;
  PaymentID: number;
  Code: string;
  Name: string;
  BName: string;
  Amount: number;
}

export interface ISupplierInvoice {
  ID: number;
  PaymentID: number;
  Code: string;
  Name: string;
  InvoiceID: string;
  InvoiceNo: string;
  Total: string;
  Amount: string;
  PaidAmount: string;
  Balance: string;
  BranchUserName: string;
  Supplier: string;
  GSTAmount: string;
  TDSAmount: string;
  NetPayable: string;
}

/** Shape returned by Finance/GetGRNsForPayment */
export interface IGRNPaymentRow {
  PaymentDetailID: number;
  PaymentID: number;
  GRNID: number;
  GRNNumber: string;
  GRNDate: string;
  SupplierInvoiceNo: string | null;
  PONumber: string;
  SupplierID: number;
  SupplierName: string;
  WarehouseBranchCode: string;
  TotalAmount: number;
  PaidAmount: number;
  Balance: number;
  Amount: number;
}

/** Shape returned by Inventory/GetAssetInstallmentsForPayment */
export interface IAssetInstallmentPaymentRow {
  InstallmentID: number;
  PaymentDetailID: number;
  PaymentID: number;
  CreditorInvoiceID: number | null;
  AssetID: number;
  AssetCode: string;
  AssetName: string;
  SupplierID: number | null;
  SupplierName: string | null;
  BranchCode: string | null;
  InstallmentNo: number;
  DueDate: string;
  InstallmentRef: string;
  TotalAmount: number;
  PaidAmount: number;
  Balance: number;
  Amount: number;
  Status: string;
}

/** Shape returned by Inventory/GetMaintenanceForPayment */
export interface IMaintenancePaymentRow {
  MaintenanceID: number;
  PaymentDetailID: number;
  PaymentID: number;
  MaintenanceRef: string;
  AssetID: number;
  AssetCode: string;
  AssetName: string;
  VendorName: string;
  StartDate: string;
  TotalAmount: number;
  PaidAmount: number;
  Balance: number;
  Amount: number;
}


@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.css']
})
export class PaymentsComponent implements AfterViewInit {
  frm!: FormGroup
  userAccessModel!: UserAccessModel;
  currentUser: string = '';
  warningMessage: string = '';
  errorMessage: string = '';
  showLoadingSpinner: boolean = false;
  bankList: any = [];
  categoryList: any = [];
  allCategoryList: any = [];
  supplierList: any = [];
  payToList: any = [];
  paymentID: number = 0
  displayedColumns: string[] = ['BankName', 'Amount'];
  dataSource!: MatTableDataSource<IBranchAmount>;
  displayedColumnsSupplier: string[] = ['InvoiceNo', 'NetPayable', 'PaidAmount', 'CurrentPayment', 'Balance', 'BranchName', 'Action'];
  // Purchase (GRN / Asset) mode adds Supplier Invoice No and a selectable paying Branch
  displayedColumnsSupplierGRN: string[] = ['InvoiceNo', 'SupplierInvoiceNo', 'NetPayable', 'PaidAmount', 'CurrentPayment', 'Balance', 'BranchName', 'BranchCode', 'Action'];
  dataSourceSupplier!: MatTableDataSource<ISupplierInvoice>;
  rows: FormArray = this.fb.array([]);
  supplierRows: FormArray = this.fb.array([]);
  supplierInvoiceDataSource = new BehaviorSubject<AbstractControl[]>([]);
  otherList: any = [];
  branchList: any = [];
  /** 'I' = pay against CreditorInvoice (Expenses), 'G' = pay against GRN / Asset Installment / Asset Maintenance (Purchase) */
  paymentRefType: 'I' | 'G' = 'I';
  isSupplierEnable = false;
  showAddInvoiceBtn: boolean = false;
  paymentTypeDisplay = "Cheque No.";
  checklistItems = [

    { value: 1, label: 'Commission' },
    { value: 2, label: 'Fund Transfer' },
    { value: 3, label: 'Against Budget' },

  ];
  hasInvalidPayment = false;
  catrgoryName: string = '';
  accShortName: string = '';
  lblNoOfCheques: any;
  selectedPaymentType: string = '1';
  existingPaymentType: string = '';
  existingChequeNo: string = '';
  showDataSourceTable: boolean = false;


  constructor(private fb: FormBuilder, public dialog: MatDialog, private _liveAnnouncer: LiveAnnouncer, private _dataService: DatasharingService, private cdr: ChangeDetectorRef,
    private _masterService: MastermoduleService, private _financeService: FinanceService, private _activatedRoute: ActivatedRoute, private route: Router) {
    this.currentUser = sessionStorage.getItem('username')!;
    this.frmInitialization();
    this.checklistItems.forEach((item) => {
      this.frm.addControl(`purposeListItem_${item.value}`, new FormControl(false));
    });

    this.userAccessModel = {
      readAccess: false,
      updateAccess: false,
      deleteAccess: false,
      createAccess: false,
    }
  }


  ngAfterViewInit() {
  }

  ngOnInit(): void {

    this.frm.get("Supplier")?.disable({ onlySelf: true });

    // 1️⃣ FIRST: Load master data
    this._financeService.GetPaymentMaster(this.currentUser)
      .subscribe((d: any) => {

        // ---- master data loaded ----
        this.bankList = d['banks'];
        this.allCategoryList = d['categories'];
        this.categoryList = this.allCategoryList.filter(
          (category: any) => category.Cat === 'U' || category.Cat === 'O'
        );
        this.supplierList = d['suppliers'];
        this.otherList = d['other'];
        this.branchList = d['branches'] || [];

        d['other'].forEach((x: IBranchAmount) => {
          x.Amount = 0;
          x.ID = 0;
          x.PaymentID = 0;
          this.addBranchAmount(x);
        });

        // 2️⃣ AFTER master data → get user access
        if (!this.currentUser || this.currentUser === 'null') {
          this._dataService.getUsername().subscribe(username => {
            this.currentUser = username;
            this.getUserAccessRights(this.currentUser, 'Payments');
            this.processRouteParams(); // 🔑
          });
        } else {
          this.getUserAccessRights(this.currentUser, 'Payments');
          this.processRouteParams(); // 🔑
        }
      });
  }
  private processRouteParams(): void {

    this._activatedRoute.queryParams.subscribe(params => {

      if (params['id']) {
        this.showLoadingSpinner = true;
        this.paymentID = params['id'];
        this.getPaymentData(this.paymentID);

      } else if (params['maintID']) {
        // Navigate from Asset Maintenance → pre-fill payment for this maintenance record
        this.paymentID = 0;
        if (this.bankList?.length) {
          const defaultBankId = this.bankList[0].BankId;
          this.frm.get('BankID')?.setValue(defaultBankId);
          this.bankSelectionChange(defaultBankId);
        }
        this.prefillFromMaintenance(+params['maintID']);

      } else {
        this.paymentID = 0;

        if (this.bankList?.length) {
          const defaultBankId = this.bankList[0].BankId;
          this.frm.get('BankID')?.setValue(defaultBankId);
          this.bankSelectionChange(defaultBankId);
        }
      }
    });
  }


  frmInitialization() {
    this.frm = this.fb.group({
      ID: [0],
      PaymentDate: ['', Validators.required],
      CreditorType: ["2"],
      Supplier: [null],
      PaymentType: ['1'],
      BankID: [''],
      ChequeNo: [''],
      cheque_status: [''],
      PaymentToD: [''],
      category_type: ['U'],
      ItemCategory: ['', Validators.required],
      PaymentTo: ['', Validators.required],
      Particulars: ['', Validators.required],
      Amount: [''],
      current_payment: [''],
      balance: [''],
      branchAmount: this.rows,
      SupplierInvoice: this.supplierRows
    });

  }

  /**
   * GRN / Asset Installment / Asset Maintenance lookups are optional for a payment.
   * If one of them fails or hangs (seen on LIVE: GetMaintenanceForPayment never answered),
   * treat it as "no lines" so the invoice rows still load instead of the table staying empty.
   */
  private safeLines<T>(source$: Observable<T[]>, ms: number = 15000): Observable<T[]> {
    return source$.pipe(
      timeout(ms),
      catchError((err) => {
        console.warn('Optional payment line lookup failed / timed out:', err);
        return of([] as T[]);
      })
    );
  }

  getPaymentData(id: number) {
    console.log('getPaymentData called with id:', id, 'currentUser:', this.currentUser);
    forkJoin({
      branchPayment: this._financeService.getBranchPayment(id),
      branchDetails: this._financeService.getBranchPaymentList(this.currentUser, id)
    }).subscribe({
      next: (results) => {
        console.log('forkJoin results:', results);
        const branchPayment = results.branchPayment;
        const branchDetails = results.branchDetails;

        const selectedCategory = this.allCategoryList.find(
          (category: any) => String(category.ID) === String(branchPayment.ItemCategory)
        );
        const categoryType = selectedCategory?.Cat === 'P' ? 'P' : 'U';

        this.frm.patchValue({
          ID: branchPayment.ID,
          PaymentDate: branchPayment.PaymentDate,
          CreditorType: branchPayment.CreditorType?.toString() || '',
          Supplier: branchPayment.Supplier,
          PaymentType: branchPayment.PaymentType?.toString() || '',
          BankID: branchPayment.BankID,
          ChequeNo: branchPayment.ChequeNo,
          cheque_status: branchPayment.ChequeStatus,
          PaymentToD: branchPayment.PaymentTo,
          category_type: categoryType,
          ItemCategory: branchPayment.ItemCategory,
          PaymentTo: branchPayment.PaymentTo,
          Particulars: branchPayment.Particulars,
          Amount: branchPayment.Amount
        });

        // Set these BEFORE calling paymentTypeChange / bankSelectionChange so the
        // saved Cheque / Account No is restored instead of being cleared.
        this.existingPaymentType = branchPayment.PaymentType?.toString();
        this.existingChequeNo = branchPayment.ChequeNo;

        // creditorChange() clears PaymentTo — run it first, then restore saved values.
        if (branchPayment.CreditorType) {
          this.creditorChange(branchPayment.CreditorType?.toString());
          this.frm.patchValue({
            Supplier: branchPayment.Supplier,
            PaymentTo: branchPayment.PaymentTo,
            PaymentToD: branchPayment.PaymentTo
          });
          if (branchPayment.CreditorType?.toString() == '1') {
            this.frm.get('PaymentToD')?.disable({ onlySelf: true });
          }
        }

        if (branchPayment.Supplier) {
          // Detect whether this payment was made against GRN / Asset Installment /
          // Asset Maintenance lines (Purchase mode) or against Creditor Invoices.
          // Older Purchase-category payments that used invoices stay in invoice mode.
          const supplierObj = this.supplierList.find((x: any) => x.Id == branchPayment.Supplier);
          const vendorName = supplierObj ? supplierObj.Name : '';
          forkJoin({
            grns:  this.safeLines(this._financeService.getGRNsForPayment(branchPayment.Supplier, id)),
            insts: this.safeLines(this._financeService.getAssetInstallmentsForPayment(branchPayment.Supplier, id)),
            maint: vendorName
                     ? this.safeLines(this._financeService.getMaintenanceForPayment(vendorName, id))
                     : of([])
          }).subscribe({
            next: ({ grns, insts, maint }) => {
              const linked =
                   (grns  || []).some((g: IGRNPaymentRow)              => g.PaymentDetailID > 0)
                || (insts || []).some((r: IAssetInstallmentPaymentRow) => r.PaymentDetailID > 0)
                || (maint || []).some((m: IMaintenancePaymentRow)      => m.PaymentDetailID > 0);
              this.paymentRefType = linked ? 'G' : 'I';
              this.supplierChange(branchPayment.Supplier);
            },
            error: () => {
              this.paymentRefType = 'I';
              this.supplierChange(branchPayment.Supplier);
            }
          });
        }
        if (branchPayment.ItemCategory) {
          this.categoryChange(categoryType, true);
          this.GetPaymentMasterCategoryTypeChangePayTo(branchPayment.ItemCategory);
        }
        if (branchPayment.BankID) {
          this.frm.get('BankID')?.setValue(branchPayment.BankID);
          this.bankSelectionChange(branchPayment.BankID);
        }
        if (branchPayment.PaymentType) {
          this.paymentTypeChange(branchPayment.PaymentType?.toString());
        }

        // Load branch payment details
        console.log('Branch payment details loaded:', branchDetails);
        if (branchDetails && branchDetails.length > 0) {
          console.log('Processing', branchDetails.length, 'branch details');
          // Clear existing rows and add loaded data
          this.rows.clear();
          branchDetails.forEach((detail: any) => {
            console.log('Adding branch detail:', detail);
            this.addBranchAmount({
              ID: detail.ID || 0,
              PaymentID: detail.PaymentID || 0,
              Code: detail.Code || '',
              Name: detail.Name || '',
              BName: detail.BName || '',
              Amount: detail.Amount || 0
            });
          });
          this.showDataSourceTable = true;
          console.log('Branch rows after adding:', this.rows.length);
        } else {
          console.log('No branch details found or empty array');
        }

        this.hideSpinner(); // Stop loading spinner after all updates
      },
      error: (err) => {
        console.error('forkJoin error:', err);
        this.showMessage(`Error loading payment data: ${err}`, 'error', 'Error Message');
        this.hideSpinner();
      }
    });
  }


  addBranchAmount(d?: IBranchAmount) {
    const row = this.fb.group({
      ID: [d?.ID],
      PaymentID: [d?.PaymentID],
      Code: [d && d.Code ? d.Code : null],
      Name: [d && d.Name ? d.Name : null],
      BName: [d && d.BName ? d.BName : null],
      Amount: [d && d.Amount ? d.Amount : null]
    });

    this.rows.push(row);

  }

  addSupplierInvoiceAmount(d?: ISupplierInvoice) {
    // Parse values and fix 2 decimals
    const total      = d?.Total      != null ? Number(Number(d.Total).toFixed(2))      : null;
    const paid       = d?.PaidAmount != null ? Number(Number(d.PaidAmount).toFixed(2)) : null;
    const amount     = d?.Amount     != null ? Number(Number(d.Amount).toFixed(2))     : null;
    const gstAmount  = d?.GSTAmount  != null ? Number(Number(d.GSTAmount).toFixed(2))  : 0;
    const tdsAmount  = d?.TDSAmount  != null ? Number(Number(d.TDSAmount).toFixed(2))  : 0;

    // Net Payable = Total + GST - TDS  (use API value when available, fallback to computed)
    const netPayable = d?.NetPayable != null
      ? Number(Number(d.NetPayable).toFixed(2))
      : (total !== null ? Number((total + gstAmount - tdsAmount).toFixed(2)) : null);

    // Balance = NetPayable - PaidAmount  (what is still outstanding)
    const balance =
      netPayable !== null && paid !== null
        ? Number((netPayable - paid).toFixed(2))
        : null;

    const row = this.fb.group({
      ID:           [d?.ID],
      PaymentID:    [d?.PaymentID],
      Code:         [d?.Code         ?? null],
      Name:         [d?.Name         ?? null],
      InvoiceID:    [d?.InvoiceID    ?? null],
      InvoiceNo:    [d?.InvoiceNo    ?? null],
      Total:        [total],
      NetPayable:   [netPayable],
      Amount:       [this.paymentID === 0 ? null : amount],
      PaidAmount:   [paid],
      BranchUserName: [d?.BranchUserName ?? null],
      Balance:      [balance],
      Supplier:     [d?.Supplier     ?? null],
      GRNID:        [null],   // always null for CreditorInvoice rows
      MaintenanceID: [null],
      RowType:      ['INVOICE']
    });

    this.supplierRows.push(row);
    this.supplierInvoiceDataSource.next(this.supplierRows.controls);
  }

  /**
   * Adds a GRN row to the supplier payment FormArray.
   * GRN total = GRN GrandTotal (already includes line GST), so Net Payable = Total.
   */
  addGRNPaymentRow(g: IGRNPaymentRow): void {
    const total   = Number(Number(g.TotalAmount || 0).toFixed(2));
    const paid    = Number(Number(g.PaidAmount  || 0).toFixed(2));
    const balance = Number((total - paid).toFixed(2));
    const amount  = this.paymentID == 0 ? null : Number(Number(g.Amount || 0).toFixed(2));

    const row = this.fb.group({
      ID:             [g.PaymentDetailID],
      PaymentID:      [g.PaymentID],
      Code:           [g.WarehouseBranchCode || 'GRN'], // → BranchPaymentDetails.Branch
      Name:           [g.SupplierName ?? null],
      InvoiceID:      [null],                           // CreditorInvoice is created on save
      InvoiceNo:      [g.GRNNumber],
      Total:          [total],
      NetPayable:     [total],
      Amount:         [amount],
      PaidAmount:     [paid],
      BranchUserName: [null],
      Balance:        [balance],
      Supplier:       [g.SupplierID],
      GRNID:          [g.GRNID],
      GRNDate:        [g.GRNDate],
      PONumber:       [g.PONumber],
      SupplierInvoiceNo: [g.SupplierInvoiceNo ?? null],
      InstallmentID:  [null],
      InstallmentRef: [null],
      MaintenanceID:  [null],
      RowType:        ['GRN']
    });

    this.supplierRows.push(row);
    this.supplierInvoiceDataSource.next(this.supplierRows.controls);
  }

  /** Adds an Asset Installment row to the supplier payment FormArray. */
  addAssetInstallmentRow(r: IAssetInstallmentPaymentRow): void {
    const total   = Number(Number(r.TotalAmount || 0).toFixed(2));
    const paid    = Number(Number(r.PaidAmount  || 0).toFixed(2));
    const balance = Number((total - paid).toFixed(2));
    const amount  = this.paymentID == 0 ? null : Number(Number(r.Amount || 0).toFixed(2));

    const row = this.fb.group({
      ID:             [r.PaymentDetailID],
      PaymentID:      [r.PaymentID],
      Code:           [r.BranchCode || r.AssetCode],
      Name:           [r.AssetName ?? null],
      InvoiceID:      [r.CreditorInvoiceID ?? null],
      InvoiceNo:      [r.InstallmentRef],
      Total:          [total],
      NetPayable:     [total],
      Amount:         [amount],
      PaidAmount:     [paid],
      BranchUserName: [null],
      Balance:        [balance],
      Supplier:       [r.SupplierID],
      GRNID:          [null],
      GRNDate:        [r.DueDate],
      PONumber:       [null],
      SupplierInvoiceNo: [null],
      InstallmentID:  [r.InstallmentID],
      InstallmentRef: [r.InstallmentRef],
      MaintenanceID:  [null],
      RowType:        ['ASSET_INST']
    });

    this.supplierRows.push(row);
    this.supplierInvoiceDataSource.next(this.supplierRows.controls);
  }

  /** Adds an Asset Maintenance row to the supplier payment FormArray. */
  addMaintenanceRow(r: IMaintenancePaymentRow): void {
    const total   = Number(Number(r.TotalAmount || 0).toFixed(2));
    const paid    = Number(Number(r.PaidAmount  || 0).toFixed(2));
    const balance = Number((total - paid).toFixed(2));
    const amount  = this.paymentID == 0 ? null : Number(Number(r.Amount || 0).toFixed(2));

    const row = this.fb.group({
      ID:             [r.PaymentDetailID],
      PaymentID:      [r.PaymentID],
      Code:           [r.AssetCode],
      Name:           [r.AssetName ?? null],
      InvoiceID:      [null],                           // CreditorInvoice is created on save
      InvoiceNo:      [r.MaintenanceRef],
      Total:          [total],
      NetPayable:     [total],
      Amount:         [amount],
      PaidAmount:     [paid],
      BranchUserName: [null],
      Balance:        [balance],
      Supplier:       [null],
      GRNID:          [null],
      GRNDate:        [r.StartDate],
      PONumber:       [null],
      SupplierInvoiceNo: [null],
      InstallmentID:  [null],
      InstallmentRef: [null],
      MaintenanceID:  [r.MaintenanceID],
      RowType:        ['MAINTENANCE']
    });

    this.supplierRows.push(row);
    this.supplierInvoiceDataSource.next(this.supplierRows.controls);
  }

  searchPayment() {
    const dialogRef = this.dialog.open(SearchPaymentsComponent, {
      disableClose: true,
      panelClass: ['wlt-c-lg-admin-dialog', 'animate__animated', 'animate__slideInDown'],
      width: '900px',
      //  position: { right: '0'}
    });
  }

  getUserAccessRights(userName: string, screenName: string) {
    this._masterService.getUserAccessRights(userName, screenName).subscribe(
      (data) => {
        if (data != null) {
          this.showLoadingSpinner = true;
          this.userAccessModel.readAccess = data.Read
          this.userAccessModel.deleteAccess = data.Delete;
          this.userAccessModel.updateAccess = data.Update;
          this.userAccessModel.createAccess = data.Create;

          if (this.userAccessModel.readAccess === true || this.currentUser == 'superadmin') {
            this.warningMessage = '';
            this.showLoadingSpinner = false;
          } else {
            this.warningMessage = `Dear <B>${this.currentUser}</B>, <br>
                      You do not have permissions to view this page. <br>
                      If you feel you should have access to this page, Please contact administrator. <br>
                      Thank you`;
            this.showLoadingSpinner = false;
          }
        }

      },
      (error) => {
        this.handleErrors(error);
      }
    );
  }
  branchAmountTable() {
    const dataSource = new BehaviorSubject<AbstractControl[]>([]);
    let d = this.frm.get('branchAmount') as FormArray;
    dataSource.next(d.controls);
    return dataSource;
  }

  supplierInvoiceTable() {
    return this.supplierInvoiceDataSource;
  }

  creditorChange(value: any) {

    this.isSupplierEnable = value == 1;
    this.frm.get("PaymentToD")?.setValue("");
    this.frm.get("PaymentTo")?.setValue("");
    if (value == 1) {
      this.frm.get("Supplier")?.enable({ onlySelf: true });

    } else {
      this.frm.get("Supplier")?.setValue("");
      this.frm.get("Supplier")?.disable({ onlySelf: true });
    }
  }

  onSubmit() {
    let data = this.frm.getRawValue();
    if (this.frm.invalid) {
      return;
    }
    if (this.frm.get('PaymentType')?.value == '1') {
      if (this.frm.get('ChequeNo')?.value == '' && this.frm.get('ChequeNo')?.value == undefined) {
        this.showMessage(`Please enter cheque no.`, 'warning', 'Warning Message')
        return;
      }
    }
    if (this.frm.get('PaymentType')?.value == '2') {
      if (this.frm.get('ChequeNo')?.value == '' && this.frm.get('ChequeNo')?.value == undefined) {
        this.showMessage(`Please enter Voucher no.`, 'warning', 'Warning Message')
        return;
      }
    }
    if (this.frm.get('PaymentType')?.value == '3') {
      this.frm.patchValue({ ChequeNo: 'Contra' });
      data['ChequeNo'] = 'Contra';
      data['BankID'] = 0;
    }
    if (this.frm.get('PaymentType')?.value == '4') {
      // If user didn't enter an Account No, default to 'OFT'
      const accountNo = this.frm.get('ChequeNo')?.value;
      data['ChequeNo'] = (accountNo && accountNo.toString().trim() !== '') ? accountNo.toString().trim() : 'OFT';
    }
    this.showLoadingSpinner = true;

    data['BankID'] = data['BankID'] != '' ? data['BankID'] : 0;
    if (data['BankID'] == 0) {
      this.accShortName = 'Contra';
    }

    if (!data['details']) {
      data['details'] = [];
    }
    let totalAmount = 0;
    if (this.frm.get("CreditorType")?.value == "2") {
      if (data['branchAmount'].length > 0) {
        data['branchAmount'].forEach((d: any) => {
          if (d['Amount'] != null || d['Amount'] != "0") {
            d['Amount'] = Number(d['Amount']);
            d['Branch'] = d['Code'];
            //data['details'].push(d);
            data['details'].push({
              ...d,
              ID: d['ID'] ? Number(d['ID']) : 0,
            });
            totalAmount = totalAmount + Number(d['Amount']);
          }
        })
      }
    } else {
      if (data['SupplierInvoice'].length > 0) {
        data['SupplierInvoice'].forEach((d: any) => {
          if (d['Amount'] != null || d['Amount'] != "0") {
            d['Amount'] = Number(d['Amount']);
            d['Branch'] = d['Code'];
            //data['details'].push(d);
            data['details'].push({
              ...d,
              ID: d['ID'] ? Number(d['ID']) : 0,
              PaymentID: d['PaymentID'] ? Number(d['PaymentID']) : 0,
              GRNID: d['GRNID'] ? Number(d['GRNID']) : null,                         // carry GRN reference
              MaintenanceID: d['MaintenanceID'] ? Number(d['MaintenanceID']) : null, // carry Maintenance reference
            });
            totalAmount = totalAmount + Number(d['Amount']);
          }
        })
      }
    }

    data['Amount'] = Number(totalAmount);
    if (!(Number(data['Amount']) > 0)) {
      this.showMessage('Current payment must be greater than zero', 'warning', 'Warning Message');
      return;
    }
    data['PaymentDate'] = this.returnDate(this.frm.get('PaymentDate')?.value);
    let total = 0;
    this.checklistItems.forEach((item) => {
      const formControl = this.frm.get(`purposeListItem_${item.value}`);

      if (formControl && formControl.value) {
        total += Math.pow(2, item.value);
      }
    });
    data['PaymentPurpose'] = total;
    data['userId'] = this.currentUser;

    // this._financeService.saveAndUpdatePayment(data).subscribe((d: any) => {
    //   this.showMessage("Payment Saved/Updated Successfully", 'success', 'Success Message');
    //   this.frm.reset();
    //   this.route.navigate(['/report/finance/print-voucher-report'], { queryParams: { Category: this.catrgoryName, ASN: this.accShortName }, queryParamsHandling: 'merge' });
    //   //this.route.navigate(['/finance/search-payments']);
    // })

    this._financeService.saveAndUpdatePayment(data).subscribe({
      next: (response: any) => {
        console.log('Response from API:', response);

        if (response && response.PaymentID) {
          const paymentId = response.PaymentID;

          this.showMessage("Payment Saved/Updated Successfully", 'success', 'Success Message');
          this.frm.reset();
          this.route.navigate(['/report/finance/print-voucher-report'], { queryParams: { id: paymentId, Category: this.catrgoryName, ASN: this.accShortName }, queryParamsHandling: 'merge' });
        }
      },
      error: (err) => {
        const apiError = err?.error;
        const msg = apiError?.detail || apiError?.inner || apiError?.message || err?.message || 'Unknown error';
        this.showMessage(`Error saving payment: ${msg}`, 'error', 'Error Message');
      }
    });

  }

  onPrint() {
    this.route.navigate(['/report/finance/print-voucher-report'], { queryParams: { Category: this.catrgoryName, ASN: this.accShortName }, queryParamsHandling: 'merge' });
  }

  deleteClickButton(): void {
    this.showLoadingSpinner = true;

    this.dialog
      .open(DialogConfirmationComponent, {
        data: `Are you sure you want to delete this payment? This will restore the related invoices back to the Payment Due list.`
      })
      .afterClosed()
      .subscribe((result: { confirmDialog: boolean; remarks: any }) => {
        if (result.confirmDialog) {

          this._financeService.deletePayment(this.paymentID, this.currentUser).subscribe({
            next: res => {
              this.showMessage(`Payment deleted successfully. Invoices have been restored to the Payment Due list.`, 'success', 'Success Message');
              // Navigate back to search payments after a short delay so the toast is visible
              setTimeout(() => {
                this.route.navigate(['/finance/search-payments']);
              }, 1500);
            },
            error: err => {
              this.showMessage(`Payment Failed to delete records due to ${err}`, 'error', 'Error Message');
            }
          });

        } else {
          this.hideSpinner();
        }
      });

  }

  cancelButtonClick() {
    this.frmInitialization();
    this.paymentRefType = 'I';
    this.catrgoryName = '';
    this.accShortName = '';
    this.paymentID = 0;
    this.route.navigate(['/finance/payments']);
  }

  returnDate(date?: any) {
    let currentDate = new Date();
    if (date) {
      currentDate = new Date(date);
    }

    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0'); // Month is zero-based
    const day = String(currentDate.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  categoryChange(value: string, preserveCategory: boolean = false) {
    if (!preserveCategory) {
      this.frm.get('ItemCategory')?.reset('');
    }
    this._financeService.GetPaymentMasterCategoryType(value).subscribe((d: any) => {
      this.categoryList = d;
    })

    // preserveCategory = edit-mode load: the payment's mode is detected in getPaymentData
    if (preserveCategory) {
      return;
    }

    // Category Type = Purchase (P) → pay a Supplier against GRN / Asset Installment / Asset Maintenance
    if (value === 'P') {
      this.frm.get('CreditorType')?.setValue('1');
      this.creditorChange('1');
      this.refTypeChange('G');
    } else {
      this.refTypeChange('I');
    }
  }

  /**
   * Switches between Creditor-Invoice mode ('I') and GRN / Asset mode ('G')
   * and reloads the supplier lines for the current supplier.
   */
  refTypeChange(type: 'I' | 'G'): void {
    this.paymentRefType = type;
    // Supplier control may be disabled — use getRawValue() to read its value
    const supplierValue = this.frm.getRawValue()['Supplier'];
    if (supplierValue) {
      this.supplierChange(supplierValue);
    } else {
      this.supplierRows.clear();
      this.supplierInvoiceDataSource.next([]);
      this.showDataSourceTable = false;
    }
  }

  /** Pre-fill the Payments form from a completed Asset Maintenance record (?maintID=). */
  private prefillFromMaintenance(maintID: number): void {
    this._financeService.getMaintenanceByIDForPayment(maintID).subscribe({
      next: (maint: any) => {
        if (!maint) return;

        const vendorName: string = maint.VendorName || '';
        const supplier = this.supplierList.find((s: any) =>
          s.Name?.toLowerCase() === vendorName.toLowerCase()
        );

        // Category Type = Purchase → GRN / Maintenance mode
        this.frm.get('category_type')?.setValue('P');
        this.categoryChange('P');

        this.frm.get('Particulars')?.setValue(
          `Maintenance: ${maint.MaintenanceNo} — ${maint.AssetCode || ''} ${maint.AssetName || ''}`
        );

        if (supplier) {
          this.frm.get('CreditorType')?.setValue('1');
          this.creditorChange('1');
          this.frm.get('Supplier')?.enable({ onlySelf: true });
          this.frm.get('Supplier')?.setValue(supplier.Id);
          this.supplierChange(supplier.Id);
        } else if (vendorName) {
          // Vendor is not a supplier — pay as "Others" with the vendor name
          this.frm.get('CreditorType')?.setValue('2');
          this.creditorChange('2');
          this.frm.get('PaymentToD')?.setValue(vendorName);
          this.frm.get('PaymentTo')?.setValue(vendorName);
        }
      },
      error: () => {}
    });
  }

  GetPaymentMasterCategoryTypeChangePayTo(value: any) {
    this._financeService.GetPaymentMasterCategoryTypeChangePayTo(value).subscribe((d: any) => {
      this.payToList = d;

      // ✅ Find and extract the selected category name
      const selected = this.categoryList.find((item: any) => item.ID == value);
      if (selected) {
        this.catrgoryName = selected.Name;
      }
    })
  }

  bankSelectionChange(value: any): void {
    // Get bank short name
    this._financeService.getBankShortName(value).subscribe({
      next: (response: any) => {
        this.accShortName = response;
      },
      error: (error) => this.handleErrors(error)
    });

    const paymentType = this.frm.get('PaymentType')?.value;

    if (paymentType === '1') {
      // Only auto-fill the next cheque number when creating a new payment.
      // When editing an existing payment, the ChequeNo is already patched from
      // the saved record and must not be overwritten with the next sequence number.
      if (this.paymentID == 0) {
        // Get next cheque number
        this._financeService.getNextChequeNumber(value).subscribe({
          next: (chequeNo: any) => {
            if (chequeNo !== null && chequeNo !== undefined) {
              const finalChequeNo = chequeNo.toString();
              this.frm.patchValue({ ChequeNo: finalChequeNo });
              // If cheque number is not zero, get number of cheques
              if (finalChequeNo != 0) {
                this._financeService.getNoOfCheques(value).subscribe({
                  next: (lblchequeNo: any) => {
                    this.lblNoOfCheques = lblchequeNo;
                  },
                  error: (error) => this.handleErrors(error)
                });
              }
            }
          },
          error: (error) => this.handleErrors(error)
        });
      } else {
        // In edit mode, still load the cheque count label for display but don't touch ChequeNo
        this._financeService.getNoOfCheques(value).subscribe({
          next: (lblchequeNo: any) => {
            this.lblNoOfCheques = lblchequeNo;
          },
          error: (error) => this.handleErrors(error)
        });
      }
    } else if (paymentType === '4' || paymentType === '5') {
      // Keep the saved Account No in edit mode
      if (this.paymentID == 0) {
        this.frm.patchValue({ ChequeNo: '' });
      }
      this.lblNoOfCheques = '';
    }
  }


  paymentTypeChange(value: any) {
    const typeStr = value?.toString();
    this.selectedPaymentType = typeStr;
    const bankId = this.frm.get('BankID')?.value;
    const isSameAsExisting = this.existingPaymentType?.toString() === typeStr;

    if (typeStr === '1') {
      // Cheque — show next cheque number from cheque book
      this.paymentTypeDisplay = "Cheque No.";
      if (isSameAsExisting) {
        // Restoring original type — put back saved cheque no
        this.frm.patchValue({ ChequeNo: this.existingChequeNo || '' });
        if (bankId) {
          this._financeService.getNoOfCheques(bankId).subscribe({
            next: (n: any) => { this.lblNoOfCheques = n; },
            error: (e) => this.handleErrors(e)
          });
        }
      } else {
        // Switching to Cheque from another type — load next cheque sequence
        if (bankId) {
          this._financeService.getNextChequeNumber(bankId).subscribe({
            next: (chequeNo: any) => {
              this.frm.patchValue({ ChequeNo: chequeNo != null ? chequeNo.toString() : '' });
            },
            error: (e) => this.handleErrors(e)
          });
          this._financeService.getNoOfCheques(bankId).subscribe({
            next: (n: any) => { this.lblNoOfCheques = n; },
            error: (e) => this.handleErrors(e)
          });
        } else {
          this.frm.patchValue({ ChequeNo: '' });
          this.lblNoOfCheques = '';
        }
      }

    } else if (typeStr === '2') {
      // Cash / Voucher — user types their own voucher number
      this.paymentTypeDisplay = "Voucher No.";
      this.lblNoOfCheques = '';
      this.frm.patchValue({ ChequeNo: isSameAsExisting ? (this.existingChequeNo || '') : '' });

    } else if (typeStr === '3') {
      // Contra — no manual entry needed
      this.paymentTypeDisplay = "Contra.";
      this.lblNoOfCheques = '';
      this.frm.patchValue({ ChequeNo: '' });

    } else if (typeStr === '4') {
      // Online Fund Transfer — user types account no
      this.paymentTypeDisplay = "Account No.";
      this.lblNoOfCheques = '';
      this.frm.patchValue({ ChequeNo: isSameAsExisting ? (this.existingChequeNo || '') : '' });
    }
  }

  // supplierChange(value: any) {
  //   this.supplierRows.clear();
  //   const paymentId = this.paymentID > 0 ? this.paymentID : 0;
  //   if(paymentId > 0){
  //      this._financeService.getCreditorInvoicePaymentList(this.currentUser, paymentId).subscribe((d: any) => {
  //     if (d?.length > 0) {
  //       this.showDataSourceTable = true;
  //     } else {
  //       this.showDataSourceTable = false;
  //     }
  //     d.forEach((d: ISupplierInvoice) => {
  //       // d.Amount = "0";
  //       // d.ID = 0;
  //       // d.PaymentID = 0;
  //       this.addSupplierInvoiceAmount(d);
  //     });

  //     // ✅ Set PaymentToD *after* invoices are loaded
  //     const selectedSupplier = this.supplierList.find((x: any) => x.Id == value);
  //     if (selectedSupplier) {
  //       this.frm.get("PaymentTo")?.setValue(selectedSupplier.Name);
  //       this.frm.get("PaymentToD")?.setValue(selectedSupplier.Name);
  //       this.frm.get("PaymentToD")?.disable({ onlySelf: true });
  //     }
  //   });
  //   }else{


  //   // this._financeService.GetPaymentSupplierInvoices(value, this.currentUser).subscribe((d: any) => {
  //   // this._financeService.getCreditorInvoicePaymentList(this.currentUser, paymentId).subscribe((d: any) => {
  //    this._financeService.getCreditorInvoicePaymentListBySupplier(this.currentUser, paymentId,value).subscribe((d: any) => {
  //     if (d?.length > 0) {
  //       this.showDataSourceTable = true;
  //     } else {
  //       this.showDataSourceTable = false;
  //     }
  //     d.forEach((d: ISupplierInvoice) => {
  //       // d.Amount = "0";
  //       // d.ID = 0;
  //       // d.PaymentID = 0;
  //       this.addSupplierInvoiceAmount(d);
  //     });

  //     // ✅ Set PaymentToD *after* invoices are loaded
  //     const selectedSupplier = this.supplierList.find((x: any) => x.Id == value);
  //     if (selectedSupplier) {
  //       this.frm.get("PaymentTo")?.setValue(selectedSupplier.Name);
  //       this.frm.get("PaymentToD")?.setValue(selectedSupplier.Name);
  //       this.frm.get("PaymentToD")?.disable({ onlySelf: true });
  //     }
  //   });
  //   }
  // }

  supplierChange(value: any) {
    this.supplierRows.clear();
    this.supplierInvoiceDataSource.next([]);

    const paymentId = this.paymentID > 0 ? this.paymentID : 0;

    // ── Purchase mode: GRNs + Asset Installments + Asset Maintenance ────────
    if (this.paymentRefType === 'G') {
      const paymentDateRaw = this.frm.getRawValue()['PaymentDate'];
      const paymentDateStr = this.returnDate(paymentDateRaw ? paymentDateRaw : new Date());

      const selectedSupplier = this.supplierList.find((x: any) => x.Id == value);
      const vendorName = selectedSupplier ? selectedSupplier.Name : '';

      forkJoin({
        grns:        this.safeLines(this._financeService.getGRNsForPayment(value, paymentId)),
        insts:       this.safeLines(this._financeService.getAssetInstallmentsForPayment(value, paymentId, paymentDateStr)),
        maintenance: vendorName
                       ? this.safeLines(this._financeService.getMaintenanceForPayment(vendorName, paymentId))
                       : of([])
      }).subscribe({
        next: ({ grns, insts, maintenance }) => {
          (grns        || []).forEach((g: IGRNPaymentRow)              => this.addGRNPaymentRow(g));
          (insts       || []).forEach((r: IAssetInstallmentPaymentRow) => this.addAssetInstallmentRow(r));
          (maintenance || []).forEach((m: IMaintenancePaymentRow)      => this.addMaintenanceRow(m));
          this.showDataSourceTable = (grns?.length > 0 || insts?.length > 0 || maintenance?.length > 0);
          this.showAddInvoiceBtn   = paymentId > 0;
          if (selectedSupplier) {
            this.frm.get("PaymentTo")?.setValue(selectedSupplier.Name);
            this.frm.get("PaymentToD")?.setValue(selectedSupplier.Name);
            this.frm.get("PaymentToD")?.disable({ onlySelf: true });
          }
        },
        error: (err) => this.showMessage(`Error loading GRN / asset lines: ${err?.message || err}`, 'error', 'Error Message')
      });
      return;
    }

    // ── Creditor Invoice mode (Expenses) ────────────────────────────────────
    let apiCall$;

    if (paymentId > 0) {
      apiCall$ = this._financeService.getCreditorInvoicePaymentList(this.currentUser, paymentId);
      //apiCall$ = this._financeService.getCreditorInvoicePaymentListBySupplier(this.currentUser, paymentId, value);
    } else {
      // this._financeService.GetPaymentSupplierInvoices(value, this.currentUser).subscribe((d: any) => {
      // this._financeService.getCreditorInvoicePaymentList(this.currentUser, paymentId).subscribe((d: any) => {
      apiCall$ = this._financeService.getCreditorInvoicePaymentListBySupplier(this.currentUser, paymentId, value);
    }

    const setPaymentTo = () => {
      const selectedSupplier = this.supplierList.find((x: any) => x.Id == value);
      if (selectedSupplier) {
        this.frm.get("PaymentTo")?.setValue(selectedSupplier.Name);
        this.frm.get("PaymentToD")?.setValue(selectedSupplier.Name);
        this.frm.get("PaymentToD")?.disable({ onlySelf: true });
      }
    };

    apiCall$.subscribe({
      next: (d: any) => {
        this.showDataSourceTable = d?.length > 0;
        // Show "Add More Invoices" button only in edit mode when supplier is set
        this.showAddInvoiceBtn = paymentId > 0 && !!value;

        (d || []).forEach((item: ISupplierInvoice) => {
          this.addSupplierInvoiceAmount(item);
        });

        // Set PaymentToD after invoices are loaded
        setPaymentTo();
      },
      error: (err) => {
        this.showAddInvoiceBtn = paymentId > 0 && !!value;
        setPaymentTo();
        this.showMessage(`Error loading supplier invoices: ${err?.error?.message || err?.message || err}`, 'error', 'Error Message');
      }
    });
  }


  validatePayments() {
    const invoiceArray = this.frm.get('SupplierInvoice') as FormArray;

    setTimeout(() => {
      this.hasInvalidPayment = invoiceArray.controls.some(ctrl => {
        const current    = +ctrl.get('Amount')?.value    || 0;
        const balance    = +ctrl.get('Balance')?.value   || 0;
        const paidAmount = +ctrl.get('PaidAmount')?.value || 0;

        // Use the highest of Balance or PaidAmount as the ceiling
        const maxAllowed = Math.max(balance, paidAmount);

        return current > maxAllowed;
      });
    });
  }

  private showMessage(message: string, icon: 'success' | 'warning' | 'info' | 'error' = 'info',
    title: 'Success Message' | 'Warning Message' | 'Error Message'): void {
    Swal.fire({
      toast: true,
      position: 'top',
      showConfirmButton: false,
      title: title,
      text: message,
      icon: icon, // Dynamically set the icon based on the parameter
      showCloseButton: false,
      timer: 5000,
      width: '600px',
      customClass: {
        popup: 'swal-top-offset'
      }
    });
    this.hideSpinner();
    return;
  }
  addMoreSupplierInvoices() {
    // Supplier control may be disabled — use getRawValue() to read its value
    const supplierValue = this.frm.getRawValue()['Supplier'];
    if (!supplierValue) return;

    // ── Purchase mode: merge pending GRNs / installments / maintenance ─────
    if (this.paymentRefType === 'G') {
      const paymentDateRaw = this.frm.getRawValue()['PaymentDate'];
      const paymentDateStr = this.returnDate(paymentDateRaw ? paymentDateRaw : new Date());

      const idsOf = (field: string) => new Set<number>(
        this.supplierRows.controls.map((c) => c.get(field)?.value).filter((id) => id != null && id !== 0)
      );
      const existingGrnIds    = idsOf('GRNID');
      const existingInstIds   = idsOf('InstallmentID');
      const existingInstCiIds = idsOf('InvoiceID');      // Full-payment installments have InstallmentID = 0
      const existingMaintIds  = idsOf('MaintenanceID');

      const selectedSupplier = this.supplierList.find((x: any) => x.Id == supplierValue);
      const vendorName = selectedSupplier ? selectedSupplier.Name : '';

      forkJoin({
        grns:        this.safeLines(this._financeService.getGRNsForPayment(supplierValue, 0)),
        insts:       this.safeLines(this._financeService.getAssetInstallmentsForPayment(supplierValue, 0, paymentDateStr)),
        maintenance: vendorName ? this.safeLines(this._financeService.getMaintenanceForPayment(vendorName, 0)) : of([])
      }).subscribe(({ grns, insts, maintenance }) => {
        let addedCount = 0;

        (grns || []).forEach((g: IGRNPaymentRow) => {
          if (!existingGrnIds.has(g.GRNID)) {
            g.Amount = 0; g.PaymentDetailID = 0; g.PaymentID = 0;
            this.addGRNPaymentRow(g);
            existingGrnIds.add(g.GRNID);
            addedCount++;
          }
        });
        (insts || []).forEach((r: IAssetInstallmentPaymentRow) => {
          const ciId = r.CreditorInvoiceID;
          const alreadyExists = existingInstIds.has(r.InstallmentID) || (ciId != null && existingInstCiIds.has(ciId));
          if (!alreadyExists) {
            r.Amount = 0; r.PaymentDetailID = 0; r.PaymentID = 0;
            this.addAssetInstallmentRow(r);
            if (r.InstallmentID) existingInstIds.add(r.InstallmentID);
            if (ciId) existingInstCiIds.add(ciId);
            addedCount++;
          }
        });
        (maintenance || []).forEach((m: IMaintenancePaymentRow) => {
          if (!existingMaintIds.has(m.MaintenanceID)) {
            m.Amount = 0; m.PaymentDetailID = 0; m.PaymentID = 0;
            this.addMaintenanceRow(m);
            existingMaintIds.add(m.MaintenanceID);
            addedCount++;
          }
        });

        if (addedCount > 0) {
          this.showDataSourceTable = true;
        } else {
          this.showMessage('No additional outstanding GRNs, asset installments or maintenance records found for this supplier.', 'info', 'Warning Message');
        }
      });
      return;
    }

    const existingInvoiceIds = new Set<string>(
      this.supplierRows.controls.map((ctrl) => ctrl.get('InvoiceID')?.value?.toString())
    );

    this._financeService
      .getCreditorInvoicePaymentListBySupplier(this.currentUser, 0, supplierValue)
      .subscribe((d: any) => {
        let addedCount = 0;
        d.forEach((item: ISupplierInvoice) => {
          const invoiceId = item.InvoiceID?.toString();
          if (!existingInvoiceIds.has(invoiceId)) {
            item.Amount = '0';
            item.ID = 0;
            item.PaymentID = 0;
            this.addSupplierInvoiceAmount(item);
            existingInvoiceIds.add(invoiceId);
            addedCount++;
          }
        });

        if (addedCount > 0) {
          this.showDataSourceTable = true;
        } else {
          this.showMessage('No additional unpaid invoices found for this supplier.', 'info', 'Warning Message');
        }
      });
  }

  removeInvoiceLine(index: number): void {
    const row = this.supplierRows.at(index);
    const lineId = row?.get('ID')?.value;
    const invoiceNo = row?.get('InvoiceNo')?.value || '';

    Swal.fire({
      title: this.paymentRefType === 'G' ? 'Remove GRN / Asset Line?' : 'Remove Invoice Line?',
      text: `Are you sure you want to remove ${invoiceNo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#c0392b',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, remove it',
      cancelButtonText: 'No, keep it',
      reverseButtons: false
    }).then((result) => {
      if (!result.isConfirmed) return;

      const doRemove = () => {
        this.supplierRows.removeAt(index);
        this.supplierInvoiceDataSource.next(this.supplierRows.controls);
        if (this.supplierRows.length === 0) {
          this.showDataSourceTable = false;
        }
      };

      if (lineId && Number(lineId) > 0) {
        // Existing DB record — call DeletePaymentLine API (sets IsDeleted = true in DB)
        this.showLoadingSpinner = true;
        this._financeService.deletePaymentLine(Number(lineId), this.currentUser).subscribe({
          next: () => {
            this.hideSpinner();
            doRemove();
          },
          error: (err) => {
            this.hideSpinner();
            this.showMessage(`Failed to delete invoice line: ${err?.error?.message || err}`, 'error', 'Error Message');
          }
        });
      } else {
        // New unsaved row — just remove from UI
        doRemove();
      }
    });
  }

  handleErrors(error: string) {
    if (error != null && error != '') {
      this.hideSpinner();
    }
  };
  hideSpinner() {
    this.showLoadingSpinner = false;
  }
}
