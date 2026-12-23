import { Component, Inject, OnInit, Optional } from '@angular/core';



import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';



import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';



import { SearchReceiptsComponent } from '../search-receipts/search-receipts.component';



import { FinanceService } from "../../../../service/finance.service";



import { MatTableDataSource } from "@angular/material/table";



import { BehaviorSubject, catchError, forkJoin, from, mapTo, Observable, of, switchMap, tap } from "rxjs";



import Swal from "sweetalert2";



import { ActivatedRoute, Router } from "@angular/router";



import { UserAccessModel } from 'src/app/model/userAccesModel';



import { DatasharingService } from 'src/app/service/datasharing.service';



import { MastermoduleService } from 'src/app/service/mastermodule.service';



import { DialogConfirmationComponent } from 'src/app/components/dialog-confirmation/dialog-confirmation.component';







export interface IInvoiceAmount {



  ID: number;



  ReceiptID: number;



  InvoiceID: number;



  InvoiceNo: string;

  InvoiceAmount: number;

  ServiceAmount: number;

  TaxAmount: number;

  InvoiceDate: string;



  PaidAmount: number;



  Branch: string;



  Client: string;



  Balance: number



}







@Component({



  selector: 'app-new-receipt',



  templateUrl: './new-receipt.component.html',



  styleUrls: ['./new-receipt.component.css']



})



export class NewReceiptComponent implements OnInit {



  frm!: FormGroup



  currentUser: string = '';



  branchList: any = [];



  bankList: any = [];



  bankInList: any = [];



  clientList: any = [];



  displayedColumns: string[] = ['Action', 'InvoiceNO', 'Amount', 'Balance', 'InvoiceDate'];



  dataSource!: MatTableDataSource<IInvoiceAmount>;



  rows: FormArray = this.fb.array([]);



  rowCheckedState: boolean[] = [];



  invoiceList: any = [];



  isAdjustment: boolean = false;



  receiptTypeID = '1';







  taxPercentage: number = 0;



  hqPercentage: number = 0;



  chequeAmount: number = 0;



  cashAmount: number = 0;



  ibgAmount: number = 0;



  taxAmount: number = 0;



  hqAmount: number = 0;



  branchAmount: number = 0;

  amountWithGST: string = '0.00';






  userAccessModel!: UserAccessModel;



  warningMessage: string = '';



  errorMessage: string = '';



  showLoadingSpinner: boolean = false;



  receiptID: number = 0;



  accShortName: string = '';



  showInvoiceTable = false;
  isDialogMode: boolean = false;
  private _editDataLoading: boolean = false; // true during getReceiptData load — skip recalc







  constructor(private fb: FormBuilder, public dialog: MatDialog, private service: FinanceService,

    private route: Router, private _activatedRoute: ActivatedRoute, private _financeService: FinanceService,

    private _dataService: DatasharingService, private _masterService: MastermoduleService,

    @Optional() private dialogRef: MatDialogRef<NewReceiptComponent>,

    @Optional() @Inject(MAT_DIALOG_DATA) public dialogData: { id: number } | null

  ) {



    this.userAccessModel = {



      readAccess: false,



      updateAccess: false,



      deleteAccess: false,



      createAccess: false,



    }







    let test = {



      "ID": 0,



      "VoucherNo": "string",







      "": "string",







      "InvoiceNumbers": "string",







      "ChequeStatus": "string",



      "IsDeleted": true,



      "LastUpdate": "2024-05-06T22:54:37.941Z",



      "LastUpdatedBy": "string"



    }



    this.frm = this.fb.group({



      ID: [0],



      ReceiptDate: ['', [Validators.required]],



      Branch: ['', [Validators.required]],



      PaymentFrom: ['', [Validators.required]],



      ReceiptType: ['1'],



      IsInvoiceAdjustment: [''],



      BankCode: [''],



      BankBranch: [''],



      ChequeNo: [''], // also IBG_no ReceiptType == 5



      ReceiptAmount: [0],//ChequeAmount || CashAmount



      ChequeAmount: [0, [Validators.required]],



      CashAmount: [0, [Validators.required]],



      ibgNo: [''],



      ibgAmount: [0, [Validators.required]],



      client: [''],



      total_invoice_amount: [''],



      balance_amount: [''],



      balance_status: ['1'],



      TaxPercentage: [''],



      TaxAmount: [''],



      HQPercentage: [''],



      HQAmount: [''],



      BranchCollection: [''], //oReceipts.ReceiptAmount - oReceipts.TaxAmount - oReceipts.HQAmount;



      CreditNoteAmount: [0],



      DebitNoteAmount: [0],



      SuspendAmount: [0],



      Particulars: [''],



      BankID: ['', [Validators.required]],



      branchAmount: this.rows,



    });



  }







  toggleRowCheckbox(index: number) {



    this.rowCheckedState[index] = !this.rowCheckedState[index];



    this.calculation();



  }







  ngOnInit(): void {



    this.currentUser = sessionStorage.getItem('username')!;



    if (this.currentUser == 'null' || this.currentUser == undefined) {



      this._dataService.getUsername().subscribe((username) => {



        this.currentUser = username;



      });



    }

    // Detect dialog mode
    if (this.dialogData && this.dialogData.id) {
      this.isDialogMode = true;
    }

    this.getUserAccessRights(this.currentUser, 'Receipts').subscribe(() => {
      if (this.isDialogMode && this.dialogData?.id) {
        this.getReceiptData(this.dialogData.id);
        return;
      }
      this._activatedRoute.queryParams.subscribe((params) => {



        if (params['id'] !== undefined) {



          this.getReceiptData(+params['id']);



        }



      });



    });











  }



  getReceiptData(id: number): void {



    this.receiptID = id;
    this._editDataLoading = true; // Prevent recalculation during data load

    forkJoin({



      receipt: this._financeService.getReceipt(id),



      // You can add more service calls here in parallel if needed



    }).subscribe({



      next: (data) => {



        // Populate form with retrieved data



        this.frm.patchValue({



          ID: data.receipt.ID,



          ReceiptDate: data.receipt.ReceiptDate,



          Branch: data.receipt.Branch,



          PaymentFrom: data.receipt.PaymentFrom,



          ReceiptType: data?.receipt?.ReceiptType.toString(),



          IsInvoiceAdjustment: data.receipt.IsInvoiceAdjustment,



          BankCode: data.receipt.BankCode,



          BankBranch: data.receipt.BankBranch,



          ChequeNo: data.receipt.ChequeNo,



          ibgNo: data.receipt.ChequeNo,



          ReceiptAmount: data.receipt.ReceiptAmount,



          // ibgAmount: data.receipt.ReceiptAmount,



          // ChequeAmount: data.receipt.ChequeAmount,



          // CashAmount: data.receipt.CashAmount,



          total_invoice_amount: data.receipt.TotalInvoiceAmount,



          balance_amount: data.receipt.BalancealanceAmount,



          TaxPercentage: data.receipt.TaxPercentage,



          TaxAmount: data.receipt.TaxAmount,



          HQPercentage: data.receipt.HQPercentage,



          HQAmount: data.receipt.HQAmount,



          BranchCollection: data.receipt.BranchCollection, // oReceipts.ReceiptAmount - oReceipts.TaxAmount - oReceipts.HQAmount;



          CreditNoteAmount: data.receipt.CreditNoteAmount,



          DebitNoteAmount: data.receipt.DebitNoteAmount,



          SuspendAmount: data.receipt.SuspendAmount,



          Particulars: data.receipt.Particulars,



          BankID: data.receipt.BankID,



        });











        // invoiceList will be populated in the forEach loop below

        // // Update additional result data if needed



        if (data.receipt.ReceiptType === 5) {



          IBG_no: data.receipt.ChequeNo // Additional field for ReceiptType == 5        



        }











        this.changeAdjustment(data.receipt.IsInvoiceAdjustment);

        // Set ReceiptAmount BEFORE changeReceiptType so the amount copies to Cheque/Cash/IBG correctly
        this.frm.patchValue({ ReceiptAmount: data.receipt.ReceiptAmount });

        this.changeReceiptType(data.receipt.ReceiptType);

        // Edit mode: set the receipt-type-specific amount field to show gross ReceiptAmount
        // DB stores ReceiptAmount = ServiceAmount + TaxAmount (gross)
        const netAmt = data.receipt.ReceiptAmount;
        if (data.receipt.ReceiptType?.toString() === '1') {
          this.frm.patchValue({ ChequeAmount: netAmt });
        } else if (data.receipt.ReceiptType?.toString() === '2') {
          this.frm.patchValue({ CashAmount: netAmt });
        } else if (data.receipt.ReceiptType?.toString() === '5') {
          this.frm.patchValue({ ibgAmount: netAmt });
        }



        this.branchChange(data.receipt.Branch);



        this.bankSelectionChange(data.receipt.BankID);



        // Show invoice table whenever there are invoice details (regardless of adjustment mode)
        if (Array.isArray(data.receipt.details) && data.receipt.details.length > 0) {

          this.showInvoiceTable = true;
          // Force isAdjustment=true so the invoice table *ngIf renders in edit mode
          this.isAdjustment = true;

        }



        // Don't call clientChange in edit mode - we already have the data

        // Just set the client value directly

        this.frm.patchValue({ client: data.receipt.client });







        if (Array.isArray(data.receipt.details)) {

          this.rows.clear();

          this.rowCheckedState = [];

          this.invoiceList = []; // Clear to avoid duplication

          data.receipt.details.forEach((d: IInvoiceAmount) => {

            d['InvoiceDate'] = this.returnDate(d['InvoiceDate']);

            d['Balance'] = Number(d['ServiceAmount']) - Number(d['PaidAmount'])

            this.invoiceList.push(d);

            this.updateBranchAmount(d);

            this.calculation();

          });

        }

        // Data load complete — allow recalculation when user edits fields
        this._editDataLoading = false;

        // Set amountWithGST display from DB-stored values
        // If Adjustment Against Invoice → round to nearest integer; otherwise keep decimals
        const storedReceipt = parseFloat(String(data.receipt.ReceiptAmount)) || 0;
        this.amountWithGST = data.receipt.IsInvoiceAdjustment
          ? Math.round(storedReceipt).toFixed(2)
          : storedReceipt.toFixed(2);

      },



      error: (err) => {



        this.handleErrors(err);



      }



    });



  }











  getUserAccessRights(userName: string, screenName: string): Observable<void> {



    return this._masterService.getUserAccessRights(userName, screenName).pipe(



      switchMap((data: any) => {



        if (data != null) {



          this.userAccessModel.readAccess = data.Read;



          this.userAccessModel.deleteAccess = data.Delete;



          this.userAccessModel.updateAccess = data.Update;



          this.userAccessModel.createAccess = data.Create;







          return this.service.GetReceiptMaster(this.currentUser).pipe(



            tap((d: any) => {



              this.branchList = (d['branchList'] || []).sort((a: any, b: any) =>
                (a.Code || '').localeCompare(b.Code || '')
              );



              this.bankList = d['bankList'];



              this.bankInList = d['banks'];



            }),



            mapTo(undefined)



          );



        } else {



          return of(undefined);



        }



      }),



      catchError((err) => {



        this.handleErrors(err);



        return of(undefined);



      })



    );



  }







  isCheckboxDisabled(): boolean {

    // Edit mode: always enable checkboxes
    if (this.receiptID > 0) {
      return false;
    }

    const chequeAmount  = +this.frm.get('ChequeAmount')?.value  || 0;
    const cashAmount    = +this.frm.get('CashAmount')?.value    || 0;
    const ibgAmount     = +this.frm.get('ibgAmount')?.value     || 0;
    const receiptAmount = +this.frm.get('ReceiptAmount')?.value || 0;

    // Enable checkbox when any payment amount is entered
    return chequeAmount === 0 && cashAmount === 0 && ibgAmount === 0 && receiptAmount === 0;


  }



  addBranchAmount(d?: IInvoiceAmount, isExisting: boolean = false) {



    const row = this.fb.group({



      ID: [d?.ID ?? null],



      InvoiceID: [d?.InvoiceID ?? null],



      InvoiceNo: [d?.InvoiceNo ?? null],



      InvoiceAmount: [d?.InvoiceAmount ?? 0],



      ServiceAmount: [d?.ServiceAmount ?? 0],



      InvoiceDate: [d?.InvoiceDate ?? null],



      PaidAmount: [d?.PaidAmount ?? 0],



      Branch: [d?.Branch ?? null],



      Client: [d?.Client ?? null],



      Balance: [d?.Balance ?? 0]



    });







    this.rows.push(row);



    this.rowCheckedState.push(isExisting); // true for existing, false for new



  }







  updateBranchAmount(d?: IInvoiceAmount) {



    const row = this.fb.group({



      ID: [d?.ID ?? null],



      InvoiceID: [d?.InvoiceID ?? null],



      InvoiceNo: [d?.InvoiceNo ?? null],



      InvoiceAmount: [d?.InvoiceAmount ?? 0],



      ServiceAmount: [d?.ServiceAmount ?? 0],



      InvoiceDate: [d?.InvoiceDate ?? null],



      PaidAmount: [d?.PaidAmount ?? 0],



      Branch: [d?.Branch ?? null],



      Client: [d?.Client ?? null],



      Balance: [d?.Balance ?? 0]



    });







    this.rows.push(row);



    this.rowCheckedState.push(true);



  }



  searchReceipt() {



    const dialogRef = this.dialog.open(SearchReceiptsComponent, {



      disableClose: true,



      panelClass: ['wlt-lg-admin-dialog', 'animate__animated', 'animate__slideInDown'],



      width: '900px',



      //  position: { right: '0'}



    });



  }







  branchChange(value: any) {



    this.service.GetClientByBranch(value).subscribe((d: any) => {



      this.clientList = d;



      let code = '';







      if (this.clientList && this.clientList.length > 0) {



        const client = this.clientList.find(

          (x: any) => x.Name === this.frm.get('PaymentFrom')?.value

        );
        code = client ? client.Code : '';
        if (client) {
          this.applyClientTds(client);
        }
      }







      this.frm.patchValue({



        client: code



      });



    })



  }







  branchAmountTable() {



    const dataSource = new BehaviorSubject<AbstractControl[]>([]);



    let d = this.frm.get('branchAmount') as FormArray;



    dataSource.next(d.controls);



    return dataSource;



  }







  bankSelectionChange(value: any): void {



    // Get bank short name



    this._financeService.getBankShortName(value).subscribe({



      next: (response: any) => {



        this.accShortName = response;



      },



      error: (error) => this.handleErrors(error)



    });



  }







  clientChange(value: any) {

    const client = this.clientList.find((x: any) => x.Code === value);
    this.applyClientTds(client);
    this.frm.patchValue({ PaymentFrom: client ? client.Name : '' });



    // No client selected ΓåÆ hide table & clear data



    if (!value) {



      this.frm.patchValue({ PaymentFrom: null });







      this.rows.clear();



      this.rowCheckedState = [];



      this.invoiceList = [];



      this.showInvoiceTable = false;







      return;



    }



    // In edit mode, don't fetch all invoices - just use the existing invoiceList

    if (this.receiptID > 0 && this.invoiceList.length > 0) {

      this.frm.patchValue({

        PaymentFrom: client ? client.Name : ''

      });

      this.showInvoiceTable = true;

      return;

    }



    this.service



      // .GetReceiptInvoiceByClient(this.frm.get('Branch')?.value, value)



      .getInvoiceDetails(this.frm.get('Branch')?.value, value, this.receiptID <= 0 ? -1 : this.receiptID)



      .subscribe((d: any[]) => {







        // Empty response ΓåÆ hide table



        if (!d || d.length === 0) {



          this.rows.clear();



          this.rowCheckedState = [];



          this.invoiceList = [];



          this.showInvoiceTable = false;



          return;



        }







        // Data exists ΓåÆ show table



        this.showInvoiceTable = true;







        this.frm.patchValue({



          PaymentFrom: client ? client.Name : ''



        });







        this.rows.clear();



        this.rowCheckedState = [];







        d.forEach((item: any) => {



          item['InvoiceDate'] = this.returnDate(item['InvoiceDate']);



          item['Balance'] =



            Number(item['ServiceAmount']) - Number(item['PaidAmount']);







          const exists = this.invoiceList.some(



            (existing: any) =>



              existing.InvoiceNo?.toString().trim() ===



              item.InvoiceNo?.toString().trim()



          );







          this.addBranchAmount(item, exists);







          if (!exists) {



            this.invoiceList.push(item);



          }



        });



      });
  }

  private applyClientTds(client: any): void {
    // Edit mode: use DB-stored % if already set (non-zero)
    // If DB has 0 (old records saved before TDS/GST was added), fall through to client master
    if (this.receiptID > 0) {
      const dbTax = Number(this.frm.get('TaxPercentage')?.value) || 0;
      const dbHQ  = Number(this.frm.get('HQPercentage')?.value)  || 0;
      if (dbTax > 0 || dbHQ > 0) {
        return; // DB has valid values — keep them, no recalculation needed
      }
      // DB values are 0 (old record) — apply from client master and recalculate
      const isTdsApplicable = client?.TDSApplicable === true || client?.TDSApplicable === 1;
      const tdsPercentage = isTdsApplicable ? Number(client.TDSPercentage) || 0 : 0;
      const isGstApplicable = client?.GSTApplicable === true || client?.GSTApplicable === 1;
      const gstPercentage = isGstApplicable ? Number(client.GSTPercentage) || 0 : 0;

      this.frm.get('HQPercentage')?.setValue(tdsPercentage);
      this.frm.get('TaxPercentage')?.setValue(gstPercentage);

      // Recalculate using net ServiceAmount (total_invoice_amount) as the base
      // because ReceiptAmount in DB is gross (service + GST)
      const netBase = parseFloat(String(this.frm.get('total_invoice_amount')?.value).replace(/,/g, '')) || 0;
      const taxAmt = netBase * gstPercentage / 100;
      const hqAmt  = netBase * tdsPercentage / 100;
      // Amount+GST rounded, then Branch Collection = round(Amount+GST) - TDS
      const amtWithGstRounded = Math.round(netBase + taxAmt);
      const branchAmt = amtWithGstRounded - hqAmt;

      this.frm.get('TaxAmount')?.setValue(taxAmt.toFixed(2));
      this.frm.get('HQAmount')?.setValue(hqAmt.toFixed(2));
      this.frm.get('BranchCollection')?.setValue(branchAmt.toFixed(2));
      this.amountWithGST = amtWithGstRounded.toFixed(2);
      return;
    }

    // New Receipt mode — apply from client master
    const isTdsApplicable = client?.TDSApplicable === true || client?.TDSApplicable === 1;
    const tdsPercentage = isTdsApplicable ? Number(client.TDSPercentage) || 0 : 0;

    const isGstApplicable = client?.GSTApplicable === true || client?.GSTApplicable === 1;
    const gstPercentage = isGstApplicable ? Number(client.GSTPercentage) || 0 : 0;

    this.frm.get('HQPercentage')?.setValue(tdsPercentage);
    this.frm.get('TaxPercentage')?.setValue(gstPercentage);

    if (!this._editDataLoading) {
      this.calculate();
    }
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







  changeReceiptType(value: string): void {

    this.receiptTypeID = value?.toString();

    // Edit mode: only update receiptTypeID for display, don't reset amounts or recalculate
    // DB-stored TaxAmount/HQAmount/BranchCollection are already correct
    if (this.receiptID > 0) {
      // Just clear validators for unused fields
      if (value?.toString() === '1') {
        this.frm.get('CashAmount')?.clearValidators();
        this.frm.get('ibgAmount')?.clearValidators();
        this.frm.get('CashAmount')?.updateValueAndValidity();
        this.frm.get('ibgAmount')?.updateValueAndValidity();
      } else if (value?.toString() === '2') {
        this.frm.get('ChequeAmount')?.clearValidators();
        this.frm.get('ibgAmount')?.clearValidators();
        this.frm.get('ChequeAmount')?.updateValueAndValidity();
        this.frm.get('ibgAmount')?.updateValueAndValidity();
      } else if (value?.toString() === '5') {
        this.frm.get('ChequeAmount')?.clearValidators();
        this.frm.get('CashAmount')?.clearValidators();
        this.frm.get('ChequeAmount')?.updateValueAndValidity();
        this.frm.get('CashAmount')?.updateValueAndValidity();
      }
      return; // Skip amount copy and recalculation in edit mode
    }

    const amount = this.frm.get("ReceiptAmount")?.value || 0;

    this.frm.patchValue({

      ChequeAmount: 0,

      CashAmount: 0,

      ibgAmount: 0

    });

    // Use if-else in place of switch

    if (value?.toString() === '1') { // Cheque

      this.frm.patchValue({ ChequeAmount: amount });

      this.frm.get('CashAmount')?.clearValidators(); // Clear validators

      this.frm.get('ibgAmount')?.clearValidators(); // Clear validators

      this.frm.get('CashAmount')?.updateValueAndValidity();

      this.frm.get('ibgAmount')?.updateValueAndValidity();

    } else if (value?.toString() === '2') { // Cash

      this.frm.patchValue({ CashAmount: amount });

      this.frm.get('ChequeAmount')?.clearValidators(); // Clear validators

      this.frm.get('ibgAmount')?.clearValidators(); // Clear validators

      this.frm.get('ChequeAmount')?.updateValueAndValidity();

      this.frm.get('ibgAmount')?.updateValueAndValidity();

    } else if (value?.toString() === '5') { // IBG

      this.frm.patchValue({ ibgAmount: amount });



      this.frm.get('ChequeAmount')?.clearValidators(); // Clear validators



      this.frm.get('CashAmount')?.clearValidators(); // Clear validators



      this.frm.get('ChequeAmount')?.updateValueAndValidity();



      this.frm.get('CashAmount')?.updateValueAndValidity();



    }







    this.calculation();



  }







  calculation() {

    let total = 0;

    for (let i = 0; i < this.invoiceList.length; i++) {

      if (this.rowCheckedState[i]) {

        // Edit mode: use ServiceAmount, New mode: use Balance (both exclude tax)
        if (this.receiptID > 0) {
          total += Number(this.invoiceList[i]['ServiceAmount']);
        } else {
          total += Number(this.invoiceList[i]['Balance']);
        }

      }

    }

    this.frm.get("total_invoice_amount")?.setValue(isNaN(total) ? '0.00' : total.toFixed(2));

    // During edit data load: skip cash/balance recalculation — stored DB values are correct
    if (this._editDataLoading) {
      return;
    }











    let cash = 0;



    const receiptTypeID = this.receiptTypeID;







    if (receiptTypeID.toString() == "1") {

      const chequeVal = this.frm.get("ChequeAmount")?.value;
      cash = parseFloat(String(chequeVal).replace(/,/g, '')) || 0;

    } else if (receiptTypeID.toString() == "2") {

      const cashVal = this.frm.get("CashAmount")?.value;
      cash = parseFloat(String(cashVal).replace(/,/g, '')) || 0;



    }



    else if (receiptTypeID.toString() == "5") {



      const cashAmount = this.frm.get("ibgAmount")?.value;

      cash = parseFloat(String(cashAmount).replace(/,/g, '')) || 0;

    }

    this.frm.get("ReceiptAmount")?.setValue(isNaN(cash) ? 0 : cash);

    const balanceRaw = total - cash;
    const balanceAmount = isNaN(balanceRaw) ? '0.00' : balanceRaw.toFixed(2);

    this.frm.get("balance_amount")?.setValue(balanceAmount);







    // let TaxAmount = Number(this.frm.get("TaxPercentage")?.value) * Number(this.frm.get("ChequeAmount")?.value / (100+ Number(this.frm.get("TaxPercentage")?.value),10));



    // this.frm.get("TaxAmount")?.setValue(TaxAmount);







    this.calculate();



  }







  calculate() {

    this.taxPercentage  = Number(this.frm.get("TaxPercentage")?.value)  || 0;
    this.hqPercentage   = Number(this.frm.get("HQPercentage")?.value)   || 0;
    this.chequeAmount   = parseFloat(String(this.frm.get("ChequeAmount")?.value).replace(/,/g, ''))   || 0;
    this.cashAmount     = parseFloat(String(this.frm.get("CashAmount")?.value).replace(/,/g, ''))     || 0;
    this.ibgAmount      = parseFloat(String(this.frm.get("ibgAmount")?.value).replace(/,/g, ''))      || 0;
    this.hqAmount       = parseFloat(String(this.frm.get("HQAmount")?.value).replace(/,/g, ''))       || 0;
    this.branchAmount   = parseFloat(String(this.frm.get("BranchCollection")?.value).replace(/,/g, '')) || 0;

    // TaxAmount: re-calculate from scratch instead of reading possibly-NaN stored value
    this.taxAmount = 0;

    const receiptTypeID = this.receiptTypeID;







    if (this.isAdjustment) {
      const receiptAmount = Number(this.frm.get("ReceiptAmount")?.value) || 0;

      // GST: use Client Master GST% (set by applyClientTds on client selection)
      this.taxAmount = receiptAmount * this.taxPercentage / 100;

      // TDS is on ServiceAmount (receiptAmount)
      this.hqAmount = receiptAmount * (this.hqPercentage / 100);

    } else if (receiptTypeID.toString() === "1") {

      // Forward GST: GST Amount = Amount × GST% / 100  (amount is GST-exclusive)
      this.taxAmount = this.chequeAmount * this.taxPercentage / 100;
      this.hqAmount = this.chequeAmount * (this.hqPercentage / 100);

    } else if (receiptTypeID.toString() === "2") {

      // Forward GST: GST Amount = Amount × GST% / 100
      this.taxAmount = this.cashAmount * this.taxPercentage / 100;
      this.hqAmount = this.cashAmount * (this.hqPercentage / 100);

    } else if (receiptTypeID.toString() === "5") {

      // Forward GST: GST Amount = Amount × GST% / 100
      this.taxAmount = this.ibgAmount * this.taxPercentage / 100;
      this.hqAmount = this.ibgAmount * (this.hqPercentage / 100);

    }

    // Amount + GST Total — rounded to nearest integer
    let baseAmt = 0;
    if (receiptTypeID.toString() === "1") {
      baseAmt = this.chequeAmount;
    } else if (receiptTypeID.toString() === "2") {
      baseAmt = this.cashAmount;
    } else if (receiptTypeID.toString() === "5") {
      baseAmt = this.ibgAmount;
    } else if (this.isAdjustment) {
      baseAmt = Number(this.frm.get("ReceiptAmount")?.value) || 0;
    }
    const gstTotal = baseAmt + (isNaN(this.taxAmount) ? 0 : this.taxAmount);
    const safeGstTotal = isNaN(gstTotal) ? 0 : gstTotal;

    // Adjustment Against Invoice ticked → round to nearest integer (e.g. 200415.00)
    // Checkbox NOT ticked → keep full decimals (e.g. 200414.58)
    if (this.isAdjustment) {
      const gstTotalRounded = Math.round(safeGstTotal);
      this.amountWithGST = gstTotalRounded.toFixed(2);
      this.branchAmount = gstTotalRounded - (isNaN(this.hqAmount) ? 0 : this.hqAmount);
    } else {
      this.amountWithGST = safeGstTotal.toFixed(2);
      this.branchAmount = safeGstTotal - (isNaN(this.hqAmount) ? 0 : this.hqAmount);
    }

    this.frm.get("TaxAmount")?.setValue(this.taxAmount.toFixed(2));
    this.frm.get("HQAmount")?.setValue(this.hqAmount.toFixed(2));
    this.frm.get("BranchCollection")?.setValue(this.branchAmount.toFixed(2));

  }

  private calculateSelectedInvoiceTax(receiptAmount: number): number {
    let remainingAmount = Math.max(0, receiptAmount);
    let taxAmount = 0;

    for (let i = 0; i < this.invoiceList.length && remainingAmount > 0; i++) {
      if (!this.rowCheckedState[i]) {
        continue;
      }

      const invoice = this.invoiceList[i];
      // Use ServiceAmount (without tax) as the base — consistent with Amount/Balance columns
      const serviceAmount = Math.max(0, Number(invoice.ServiceAmount) || 0);
      const availableAmount = this.receiptID > 0
        ? serviceAmount
        : Math.max(0, Number(invoice.Balance) || 0);
      const allocatedAmount = Math.min(remainingAmount, availableAmount);

      // Ratio: how much of the service amount is being paid → apply same ratio to tax
      if (serviceAmount > 0 && allocatedAmount > 0) {
        taxAmount += (Math.max(0, Number(invoice.TaxAmount) || 0) * allocatedAmount) / serviceAmount;
        remainingAmount -= allocatedAmount;
      }
    }

    return taxAmount;
  }







  dynamicCalculation() {



    const taxPercentage = this.frm.get('TaxPercentage')?.value || 0;



    const hqPercentage = this.frm.get('HQPercentage')?.value || 0;







    let baseAmount = 0;



    if (this.receiptTypeID.toString() == '1') {



      baseAmount = parseFloat(this.frm.get('ChequeAmount')?.value) || 0;



    } else if (this.receiptTypeID.toString() == '2') {



      baseAmount = parseFloat(this.frm.get('CashAmount')?.value) || 0;



    }







    if (baseAmount > 0) {



      const taxAmount = (taxPercentage * baseAmount) / (100 + Number(taxPercentage));



      this.frm.get('TaxAmount')?.setValue(this.formatCurrency(taxAmount));







      const taxAmt = this.getCurrencyValue(this.frm.get('TaxAmount')?.value);



      const hqAmount = (baseAmount - taxAmt) * (hqPercentage / 100);



      this.frm.get('HQAmount')?.setValue(this.formatCurrency(hqAmount));







      const hqAmt = this.getCurrencyValue(this.frm.get('HQAmount')?.value);



      const branchAmount = baseAmount - taxAmt - hqAmt;



      this.frm.get('BranchCollection')?.setValue(branchAmount.toFixed(2));



    }



  }







  formatCurrency(num: number): string {



    return Number(num).toFixed(2);



  }







  getCurrencyValue(str: any): number {



    if (typeof str === 'string') {



      return parseFloat(str.replace(/[^0-9.-]+/g, '')) || 0;



    }



    return Number(str) || 0;



  }



  onPrint() {



    this.route.navigate(['/report/finance/receipt-voucher-report'], { queryParams: { ASN: this.accShortName }, queryParamsHandling: 'merge' });



  }



  onSubmit() {



    let data = this.frm.getRawValue();



    if (this.frm.invalid) {



      return;



    }



    if (this.frm.get('ReceiptType')?.value == '5') {



      // if (this.frm.get('ibgNo')?.value?.length !== 18) {



      //   this.showMessage('IBG number must be 18 digit', 'warning', 'Warning Message')



      //   return;



      // }



    }



    if (this.frm.get('ReceiptType')?.value == '1') {



      const bankBranch = this.frm.get('BankBranch')?.value;



      if (this.frm.get('ChequeNo')?.value?.length !== 6) {



        this.showMessage('ChequeNo number must be 6 digit', 'warning', 'Warning Message')



        return;



      }



      if (!bankBranch) {



        this.showMessage('Bank Branch cannot be empty.', 'warning', 'Warning Message')



        return;



      }



    }







    // if (this.frm.get('ReceiptType')?.value == '5' || this.frm.get('ReceiptType')?.value == '1') {



    //   data['ReceiptAmount'] = this.frm.get('ChequeAmount')?.value;



    // }



    // else {



    //   data['ReceiptAmount'] = this.frm.get('CashAmount')?.value;



    // }







    if (this.isAdjustment == true) {



      const clientValue = this.frm.get('client')?.value;



      if (!clientValue) {



        this.showMessage('Please select Client.', 'warning', 'Warning Message');



        return;



      }



    }







    data['ReceiptDate'] = this.returnDate(this.frm.get('ReceiptDate')?.value);

    // ReceiptAmount = ServiceAmount + TaxAmount (gross including GST)
    const _serviceAmt = Number(this.frm.get('ReceiptAmount')?.value) || 0;
    const _taxAmt     = Number(this.frm.get('TaxAmount')?.value)     || 0;
    const _grossAmt   = _serviceAmt + _taxAmt;
    // Adjustment Against Invoice ticked → round to nearest integer before saving
    // Checkbox NOT ticked → save exact decimal amount as entered
    data['ReceiptAmount'] = this.isAdjustment ? Math.round(_grossAmt) : parseFloat(_grossAmt.toFixed(2));



    data['ChequeNo'] = this.frm.get('ChequeNo')?.value ? this.frm.get('ChequeNo')?.value : this.frm.get('ibgNo')?.value ? this.frm.get('ibgNo')?.value : '';



    const isInvoiceAdjustment = this.frm.get("IsInvoiceAdjustment")?.value;



    if (isInvoiceAdjustment === "" || isInvoiceAdjustment === undefined) {



      data['IsInvoiceAdjustment'] = false;



      //this.frm.get("IsInvoiceAdjustment")?.setValue(false);



    }







    const bankID = this.frm.get("BankID")?.value;







    if (bankID === "" || bankID === undefined || bankID === null) {



      data['BankID'] = 0;



      //this.frm.get("BankID")?.setValue(0);



    }



    let details: any = [];



    var balance = this.frm.get("ReceiptAmount")?.value



    for (let i = 0; i < this.invoiceList.length; i++) {



      if (this.rowCheckedState[i]) {



        if (balance >= Number(this.invoiceList[i]['ServiceAmount'])) {



          if (Number(this.invoiceList[i]['ServiceAmount']) == 0) {



            var dAmount = 0;



            this.service.GetReceiptDetailRowAmount(this.invoiceList[i]['ID'], this.invoiceList[i]['ReceiptID'], this.invoiceList[i]['InvoiceID']).subscribe((d: any) => {







              if (d.length > 0) {



                dAmount = d[0]['Amount'];



              }



            })



            if (this.frm.get("balance_status")?.value == "1") {



              details.push({



                ID: this.invoiceList[i]['ID'],



                ReceiptID: this.invoiceList[i]['ReceiptID'],



                InvoiceID: this.invoiceList[i]['InvoiceID'],



                Amount: dAmount,



                BalanceStatus: this.frm.get("balance_status")?.value,



                BalanceAmount: 0



              })







            } else {



              details.push({



                ID: this.invoiceList[i]['ID'],



                ReceiptID: this.invoiceList[i]['ReceiptID'],



                InvoiceID: this.invoiceList[i]['InvoiceID'],



                Amount: dAmount,



                BalanceStatus: this.frm.get("balance_status")?.value,



                BalanceAmount: this.frm.get("balance_amount")?.value



              })



            }



            balance = 0;



          } else {



            details.push({



              ID: this.invoiceList[i]['ID'],



              ReceiptID: this.invoiceList[i]['ReceiptID'],



              InvoiceID: this.invoiceList[i]['InvoiceID'],



              Amount: this.invoiceList[i]['ServiceAmount'],



              BalanceStatus: this.frm.get("balance_status")?.value,



              BalanceAmount: this.frm.get("balance_amount")?.value



            })



            balance -= Number(this.invoiceList[i]['ServiceAmount'])



          }



        } else if (balance > 0) {



          this.invoiceList[i]



          details.push({



            ID: this.invoiceList[i]['ID'],



            ReceiptID: this.invoiceList[i]['ReceiptID'],



            InvoiceID: this.invoiceList[i]['InvoiceID'],



            Amount: balance,



            BalanceStatus: this.frm.get("balance_status")?.value,



            BalanceAmount: Number(this.invoiceList[i]['Balance']) - balance



          })



          balance = 0;



        }



      }



    }



    data['details'] = details;



    data['TaxPercentage'] = data['TaxPercentage'] == '' ? '0.00' : data['TaxPercentage'];



    data['HQPercentage'] = data['HQPercentage'] == '' ? '0.00' : data['HQPercentage'];

    // ChequeStatus: default 'N' (New) if not set — backend expects char, never send null/empty
    if (!data['ChequeStatus'] || data['ChequeStatus'] === '' || data['ChequeStatus'] === '\0') {
      data['ChequeStatus'] = 'N';
    }

    // ReceiptType must be integer for backend
    data['ReceiptType'] = parseInt(data['ReceiptType'], 10) || 1;

    // BankID must be integer/decimal for backend
    data['BankID'] = data['BankID'] ? Number(data['BankID']) : 0;

    // LastUpdatedBy: set current user
    data['LastUpdatedBy'] = this.currentUser;

    console.log('data: ', data)







    this._financeService.SaveAndUpdateReceipt(data).subscribe({



      next: (response: any) => {







        if (response && response.ReceiptID) {



          const receiptID = response.ReceiptID;







          this.showMessage("Receipt Saved/Updated Successfully", 'success', 'Success Message');
          if (this.isDialogMode && this.dialogRef) {
            this.dialogRef.close({ saved: true });
          } else if (this.receiptID > 0) {
            this.route.navigate(['/report/finance/receipt-voucher-report'], { queryParams: { id: this.receiptID, ASN: this.accShortName }, queryParamsHandling: 'merge' });
          } else {
            this.route.navigate(['/report/finance/receipt-voucher-report'], { queryParams: { id: receiptID, ASN: this.accShortName }, queryParamsHandling: 'merge' });
          }



          this.frm.reset();



        }



      },



      error: (err) => {

        const msg = err?.error?.message || err?.error || err?.message || 'Error saving payment';
        console.error('SaveAndUpdateReceipt error:', err);
        this.showMessage(typeof msg === 'string' ? msg : 'Error saving payment', 'error', 'Error Message');

      }



    });







  }



  deleteClickButton(): void {



    this.showLoadingSpinner = true;







    this.dialog



      .open(DialogConfirmationComponent, {



        data: `Are you sure you want to delete this Receipt?`



      })



      .afterClosed()



      .subscribe((result: { confirmDialog: boolean; remarks: any }) => {



        if (result.confirmDialog) {







          this._financeService.deleteReceipt(this.receiptID, this.currentUser).subscribe({



            next: res => {



              this.showMessage(`Receipt deleted successfully.`, 'success', 'Success Message');
              if (this.isDialogMode && this.dialogRef) { this.dialogRef.close({ deleted: true }); } else { this.route.navigate(['/finance/receipts/search-receipt']); }



            },



            error: err => {



              this.showMessage(`Receipt Failed to delete records due to ${err}`, 'error', 'Error Message');



            }



          });







        } else {



          this.hideSpinner();



        }



      });







  }



  cancelButtonClick() {
    this.frm.reset();
    this.receiptID = 0;
    this.accShortName = '';
    if (this.isDialogMode && this.dialogRef) {
      this.dialogRef.close(null);
    } else {
      this.route.navigate(['/finance/receipts/new-receipt']);
    }
  }



  changeAdjustment(value: string) {
    this.isAdjustment = this.frm.get("IsInvoiceAdjustment")?.value;
    this.calculation();
  }







  changeBalanceStatus() {



    var balanceStatus = this.frm.get("balance_status")?.value;



    var balanceAmount = this.frm.get("balance_amount")?.value;



    this.frm.get("CreditNoteAmount")?.setValue(0);



    this.frm.get("SuspendAmount")?.setValue(0);



    if (balanceStatus === "2") {



      this.frm.get("CreditNoteAmount")?.setValue(balanceAmount)



    } else if (balanceStatus === "3") {



      this.frm.get("SuspendAmount")?.setValue(balanceAmount)



    }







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



  handleErrors(error: string) {



    if (error != null && error != '') {



      this.hideSpinner();



    }



  };



  hideSpinner() {



    this.showLoadingSpinner = false;



  }



}
