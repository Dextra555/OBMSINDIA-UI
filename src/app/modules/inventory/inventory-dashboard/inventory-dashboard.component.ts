import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { MatDialog } from '@angular/material/dialog';
import {
  ApexNonAxisChartSeries, ApexChart, ApexDataLabels, ApexLegend,
  ApexTooltip, ApexPlotOptions, ApexAxisChartSeries, ApexXAxis,
  ApexYAxis, ApexStroke, ApexFill, ApexGrid
} from 'ng-apexcharts';

import { InventoryService } from '../../../service/inventory.service';
import { MastermoduleService } from '../../../service/mastermodule.service';
import { UserAccessModel } from '../../../model/userAccesModel';
import {
  PendingActivityDialogComponent,
  PendingActivityType
} from './pending-activity-dialog/pending-activity-dialog.component';

@Component({
  selector: 'app-inventory-dashboard',
  templateUrl: './inventory-dashboard.component.html',
  styleUrls: ['./inventory-dashboard.component.css']
})
export class InventoryDashboardComponent implements OnInit {

  // â”€â”€ Auth â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  currentUser: string = '';
  userRole: string    = '';
  userAccessModel: UserAccessModel = new UserAccessModel();
  warningMessage: string = '';

  // â”€â”€ State â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  showLoadingSpinner = false;
  lastUpdated: Date | null = null;

  // â”€â”€ KPI Cards â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  totalItems       = 0;
  totalStockValue  = 0;
  totalStockQty    = 0;
  pendingTransfers = 0;
  pendingIssues    = 0;
  lowStockItems    = 0;

  // â”€â”€ Global Summary (right panel) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  globalSummary: any = {};

  // â”€â”€ Donut Chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  donutSeries: ApexNonAxisChartSeries = [];
  donutLabels: string[] = [];
  donutValueLabels: string[] = [];   // RM-formatted labels for legend
  donutTotal = 0;
  donutChart: ApexChart = {
    type: 'donut', height: 280, fontFamily: 'Poppins, sans-serif'
  };
  donutDataLabels: ApexDataLabels = {
    enabled: false
  };
  donutLegend: ApexLegend = {
    show: false   // we render a custom legend to show RM values
  };
  donutTooltip: ApexTooltip = {
    y: { formatter: (v: number) => 'RM ' + this.formatNum(v) }
  };
  donutPlotOptions: ApexPlotOptions = {
    pie: {
      donut: {
        size: '60%',
        labels: {
          show: true,
          total: {
            show: true, label: 'Total', color: '#4D1220',
            formatter: (w: any) => {
              const t = w.globals.seriesTotals.reduce((a: number, b: number) => a + b, 0);
              return 'RM ' + this.formatNum(t);
            }
          }
        }
      }
    }
  };
  donutColors = ['#1e88e5','#e53935','#43a047','#fb8c00','#8e24aa',
                 '#00acc1','#6d4c41','#546e7a','#d81b60','#00897b'];

  // â”€â”€ Bar Chart â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  barSeries: ApexAxisChartSeries = [
    { name: 'Inward (Qty)', data: [] },
    { name: 'Outward (Qty)', data: [] }
  ];
  barChart: ApexChart = {
    type: 'bar', height: 280, fontFamily: 'Poppins, sans-serif',
    toolbar: { show: false }
  };
  barDataLabels: ApexDataLabels = { enabled: false };
  barXAxis: ApexXAxis = {
    categories: [],
    labels: { style: { fontSize: '11px', fontFamily: 'Poppins, sans-serif' } }
  };
  barYAxis: ApexYAxis = {
    labels: {
      formatter: (v: number) => v % 1 === 0 ? v.toString() : v.toFixed(1)
    }
  };
  barStroke: ApexStroke = { show: true, width: 2, colors: ['transparent'] };
  barFill: ApexFill = { opacity: 1 };
  barColors = ['#43a047', '#e53935'];
  barGrid: ApexGrid = { row: { colors: ['#f9f9f9', 'transparent'] } };

  // â”€â”€ Low Stock Alerts â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  lowStockAlerts: any[] = [];
  assetExpiryAlerts: any[] = [];

  // â”€â”€ Pending Activities â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  pendingActivities: any = {};

  // â”€â”€ Recent Transactions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  recentTransactions: any[] = [];

  // â”€â”€ Stock Qty by Warehouse â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  itemWarehouseRaw: any[] = [];
  whQtyHeaders: string[] = [];    // unique warehouse names
  whQtyRows: any[]       = [];    // pivoted rows: { ItemName, [wh]: qty, Total }

  // â”€â”€ Quick Access links â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  quickLinks = [
    { label: 'Item Master',          icon: 'inventory_2',     route: '/inventory/item-master',           color: '#4D1220' },
    { label: 'Opening Stock',        icon: 'open_in_browser', route: '/inventory/opening-stock',         color: '#1976d2' },
    { label: 'Purchase Entry (PO)',  icon: 'shopping_cart',   route: '/inventory/purchase-order',        color: '#388e3c' },
    { label: 'GRN (Stock In)',       icon: 'move_to_inbox',   route: '/inventory/goods-receipt',         color: '#f57c00' },
    { label: 'Stock Transfer',       icon: 'swap_horiz',      route: '/inventory/stock-transfer',        color: '#7b1fa2' },
    { label: 'Stock Issue (Out)',     icon: 'outbox',          route: '/inventory/stock-issue',           color: '#c62828' },
    { label: 'Stock Adjustment',     icon: 'tune',            route: '/inventory/stock-adjustment',      color: '#0277bd' },
    { label: 'Stock Reports',        icon: 'assessment',      route: '/inventory/stock-balance-summary', color: '#00796b' }
  ];

  constructor(
    private _inventoryService: InventoryService,
    private _masterService: MastermoduleService,
    private _dialog: MatDialog
  ,
    private titleService: Title) {}

  ngOnInit(): void {
    this.titleService.setTitle('Inventory Dashboard');
    this.currentUser = sessionStorage.getItem('username') ?? '';
    const rawRole    = sessionStorage.getItem('userrole');
    this.userRole    = (rawRole === '2' || rawRole === 'true') ? 'superadmin' : rawRole === '1' ? 'admin' : 'user';
    this.checkAccessAndLoad();
  }

  checkAccessAndLoad(): void {
    if (this.currentUser === 'superadmin' || this.userRole === 'superadmin') {
      this.userAccessModel.readAccess = true;
      this.loadDashboard();
      return;
    }
    this._masterService.getUserAccessRights(this.currentUser, 'Inventory Dashboard').subscribe(
      (data: any) => {
        if (data?.Read) {
          this.userAccessModel.readAccess = true;
          this.loadDashboard();
        } else {
          this.warningMessage =
            `Dear <b>${this.currentUser}</b>, you do not have permission to view the Inventory Dashboard. ` +
            `Please contact your administrator.`;
        }
      },
      () => { this.warningMessage = 'Unable to verify permissions. Please refresh and try again.'; }
    );
  }

  loadDashboard(): void {
    this.showLoadingSpinner = true;
    this._inventoryService.getInventoryDashboard().subscribe(
      (data: any) => {
        this.showLoadingSpinner = false;
        this.lastUpdated = new Date();

        // KPI
        this.totalItems       = data.TotalItems       ?? 0;
        this.totalStockValue  = data.TotalStockValue  ?? 0;
        this.totalStockQty    = data.TotalStockQty    ?? 0;
        this.pendingTransfers = data.PendingTransfers ?? 0;
        this.pendingIssues    = data.PendingIssues    ?? 0;
        this.lowStockItems    = data.LowStockItems    ?? 0;

        // Global summary
        this.globalSummary = data.GlobalSummary ?? {};

        // Donut
        const wh: any[] = data.WarehouseStocks ?? [];
        this.donutSeries      = wh.map(w => +(w.StockValue ?? 0));
        this.donutLabels      = wh.map(w => w.WarehouseName ?? '');
        this.donutValueLabels = wh.map(w => 'RM ' + this.formatNum(+(w.StockValue ?? 0)));
        this.donutTotal       = this.donutSeries.reduce((a, b) => a + b, 0);

        // Bar
        const mov: any[] = data.MonthlyMovements ?? [];
        this.barXAxis  = { ...this.barXAxis, categories: mov.map(m => m.DateLabel ?? '') };
        this.barSeries = [
          { name: 'Inward (Qty)',  data: mov.map(m => +(m.InwardQty  ?? 0)) },
          { name: 'Outward (Qty)', data: mov.map(m => +(m.OutwardQty ?? 0)) }
        ];

        // Low stock
        this.lowStockAlerts = data.LowStockAlerts ?? [];

        // Pending activities
        this.pendingActivities = data.PendingActivities ?? {};

        // Recent transactions
        this.recentTransactions = data.RecentTransactions ?? [];

        // Item/warehouse pivot
        this.buildWhQtyPivot(data.ItemWarehouseQty ?? []);
        this.assetExpiryAlerts = data.AssetExpiryAlerts ?? [];
      },
      () => {
        this.showLoadingSpinner = false;
        this.warningMessage = 'Unable to load dashboard data. Please try again.';
      }
    );
  }

  // â”€â”€ Pending Activities dialog â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  openPendingActivity(type: PendingActivityType, title: string, count: number): void {
    this._dialog.open(PendingActivityDialogComponent, {
      width: '820px',
      maxWidth: '95vw',
      maxHeight: '90vh',
      panelClass: 'inv-pending-dialog-panel',
      data: { activityType: type, title, count }
    });
  }

  // â”€â”€ Pivot RS8 into cross-tab rows â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  buildWhQtyPivot(raw: any[]): void {
    if (!raw.length) { this.whQtyHeaders = []; this.whQtyRows = []; return; }

    // Collect unique warehouse names (preserve order of first appearance)
    const whSet = new Set<string>();
    raw.forEach(r => whSet.add(r.WarehouseName));
    this.whQtyHeaders = Array.from(whSet);

    // Group by ItemName
    const itemMap = new Map<string, any>();
    raw.forEach(r => {
      if (!itemMap.has(r.ItemName)) {
        itemMap.set(r.ItemName, { ItemName: r.ItemName, TotalQty: r.TotalQty });
      }
      itemMap.get(r.ItemName)![r.WarehouseName] = +(r.Qty ?? 0);
    });
    this.whQtyRows = Array.from(itemMap.values());
  }

  // â”€â”€ Formatting â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  formatNum(v: number): string {
    if (!v) return '0';
    return v.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  formatRM(v: number): string {
    if (!v) return '0.00';
    return v.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatQty(v: number): string {
    if (v == null) return '0';
    return v % 1 === 0 ? this.formatNum(v) :
      v.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  formatDate(d: any): string {
    if (!d) return '';
    const dt = new Date(d);
    return dt.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })
      .replace(/\//g, '-');
  }

  /** Returns true when a transaction type is an inward movement */
  isInward(code: string): boolean {
    return ['OPENING','STOCK_IN','ISSUE_RETURN','TRANSFER_IN','ADJ_PLUS'].includes(code);
  }

  get currentMonthLabel(): string {
    return new Date().toLocaleString('en-GB', { month: 'long', year: 'numeric' });
  }

  // ── User Manual ──────────────────────────────────────────────────────────
  openUserManual(): void {
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OBMS Inventory — End User Manual</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f9f9f9; color: #333; font-size: 14px; }
    .top-bar { background: #4b2c3b; color: #fff; padding: 12px 32px; display: flex; align-items: center; gap: 16px; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 6px rgba(0,0,0,0.3); }
    .top-bar .logo img { height: 40px; width: auto; display: block; }
    .top-bar .title { font-size: 18px; font-weight: 500; opacity: 0.9; }
    .top-bar .version { margin-left: auto; font-size: 11px; opacity: 0.7; background: rgba(255,255,255,0.15); padding: 4px 10px; border-radius: 12px; }
    .wrapper { display: flex; min-height: calc(100vh - 60px); }
    .toc { width: 240px; min-width: 240px; background: #4b2c3b; padding: 20px 0; position: sticky; top: 60px; height: calc(100vh - 60px); overflow-y: auto; }
    .toc h3 { font-size: 10px; font-weight: 700; text-transform: uppercase; color: rgba(255,255,255,0.45); letter-spacing: 1.5px; padding: 0 18px 10px; }
    .toc a { display: block; padding: 8px 18px; color: rgba(255,255,255,0.75); text-decoration: none; font-size: 13px; border-left: 3px solid transparent; transition: all 0.15s; }
    .toc a:hover { background: rgba(255,255,255,0.1); color: #fff; border-left-color: #822839; }
    .toc a.sub { padding-left: 32px; font-size: 12px; color: rgba(255,255,255,0.55); }
    .toc a.sub:hover { color: #fff; background: rgba(255,255,255,0.08); }
    .content { flex: 1; padding: 32px 40px; max-width: 960px; }
    h1.page-title { font-size: 26px; color: #4D1220; margin-bottom: 6px; }
    .subtitle { color: #888; font-size: 13px; margin-bottom: 32px; border-bottom: 2px solid #e0e0e0; padding-bottom: 16px; }
    .section { margin-bottom: 40px; }
    .section-header { display: flex; align-items: center; gap: 10px; background: linear-gradient(90deg, #fdf0f2, #fde8ec); border-left: 4px solid #4D1220; padding: 10px 16px; border-radius: 0 8px 8px 0; margin-bottom: 16px; }
    .section-header .num { background: #4D1220; color: #fff; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0; }
    .section-header h2 { font-size: 16px; color: #4D1220; margin: 0; }
    p { line-height: 1.7; margin-bottom: 10px; color: #444; }
    .steps { counter-reset: step; list-style: none; padding: 0; }
    .steps li { counter-increment: step; display: flex; gap: 12px; margin-bottom: 10px; align-items: flex-start; }
    .steps li::before { content: counter(step); background: #4D1220; color: #fff; min-width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; margin-top: 2px; }
    .info-box { background: #fdf0f2; border-left: 4px solid #4D1220; padding: 10px 14px; border-radius: 0 6px 6px 0; margin: 12px 0; font-size: 13px; }
    .warn-box { background: #fff3e0; border-left: 4px solid #e65100; padding: 10px 14px; border-radius: 0 6px 6px 0; margin: 12px 0; font-size: 13px; }
    .tip-box { background: #e8f5e9; border-left: 4px solid #2e7d32; padding: 10px 14px; border-radius: 0 6px 6px 0; margin: 12px 0; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
    th { background: #4D1220; color: #fff; padding: 8px 12px; text-align: left; }
    td { padding: 7px 12px; border-bottom: 1px solid #eee; }
    tr:nth-child(even) td { background: #fafafa; }
    .badge { display: inline-block; padding: 2px 10px; border-radius: 10px; font-size: 11px; font-weight: 600; color: #fff; }
    .badge-blue { background: #1565c0; } .badge-purple { background: #4D1220; } .badge-green { background: #2e7d32; }
    .badge-teal { background: #00695c; } .badge-orange { background: #e65100; } .badge-red { background: #c62828; }
    .field { display: inline-block; background: #fdf0f2; color: #4D1220; padding: 1px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; }
    h3.sub-h { margin: 16px 0 8px; color: #4D1220; font-size: 14px; }
    @media print { .toc { display: none; } .top-bar { position: static; } .content { padding: 10px; } }
  </style>
</head>
<body>
<div class="top-bar">
  <div class="title">OBMS Inventory — End User Manual</div>
  <div class="version">Version 1.0 · 2026</div>
</div>
<div class="wrapper">
  <nav class="toc">
    <h3>Contents</h3>
    <a href="#s1">1. Overview</a>
    <a href="#s2">2. Item Master</a>
    <a href="#s3">3. Asset Master</a>
    <a class="sub" href="#s3-1">3.1 Create / Edit Asset</a>
    <a class="sub" href="#s3-2">3.2 Payment Terms</a>
    <a class="sub" href="#s3-3">3.3 Vehicle Fields</a>
    <a href="#s4">4. Purchase Flow</a>
    <a class="sub" href="#s4-1">4.1 Purchase Requisition</a>
    <a class="sub" href="#s4-2">4.2 Purchase Order</a>
    <a class="sub" href="#s4-3">4.3 Goods Receipt (GRN)</a>
    <a href="#s5">5. Stock Operations</a>
    <a class="sub" href="#s5-1">5.1 Stock Issue</a>
    <a class="sub" href="#s5-2">5.2 Stock Transfer</a>
    <a class="sub" href="#s5-3">5.3 Stock Adjustment</a>
    <a href="#s6">6. Inventory Dashboard</a>
    <a class="sub" href="#s6-1">6.1 KPI Cards</a>
    <a class="sub" href="#s6-2">6.2 Asset Expiry Alerts</a>
    <a href="#s7">7. Reports</a>
    <a href="#s8">8. FAQ &amp; Troubleshooting</a>
  </nav>
  <main class="content">
    <h1 class="page-title">OBMS Inventory — End User Manual</h1>
    <p class="subtitle">Operations &amp; Business Management System · Inventory Module · OBMS India</p>
    <div class="section" id="s1">
      <div class="section-header"><div class="num">1</div><h2>Overview</h2></div>
      <p>The OBMS Inventory module manages the full lifecycle of stock items and fixed assets — from purchase requisition through to stock issue and asset disposal.</p>
      <table>
        <tr><th>Sub-module</th><th>Purpose</th></tr>
        <tr><td>Item Master</td><td>Define stock items, UOM, reorder levels</td></tr>
        <tr><td>Asset Master</td><td>Register fixed assets, track expiry dates &amp; payments</td></tr>
        <tr><td>Purchase Flow</td><td>PR → PO → GRN workflow</td></tr>
        <tr><td>Stock Operations</td><td>Issue, Transfer, Adjustment, Damage/Loss</td></tr>
        <tr><td>Inventory Dashboard</td><td>KPI summary, charts, alerts</td></tr>
        <tr><td>Reports</td><td>Stock Ledger, Current Stock, Asset Reports etc.</td></tr>
      </table>
    </div>
    <div class="section" id="s2">
      <div class="section-header"><div class="num">2</div><h2>Item Master</h2></div>
      <p>Item Master stores all stock items used across warehouses.</p>
      <ul class="steps">
        <li>Go to <strong>Inventory → Item Master</strong>.</li>
        <li>Click <strong>+ New Item</strong> to create a new item.</li>
        <li>Fill in <span class="field">Item Code</span>, <span class="field">Item Name</span>, <span class="field">UOM</span>, <span class="field">Category</span>, and <span class="field">Reorder Level</span>.</li>
        <li>Click <strong>Save</strong>.</li>
      </ul>
      <div class="tip-box">💡 Set a <strong>Reorder Level</strong> so the dashboard Low Stock Alert notifies you when stock falls below that quantity.</div>
    </div>
    <div class="section" id="s3">
      <div class="section-header"><div class="num">3</div><h2>Asset Master</h2></div>
      <p>Asset Master registers fixed assets (vehicles, office equipment, machinery) and tracks purchase, payment, and expiry dates.</p>
      <h3 class="sub-h" id="s3-1">3.1 Create / Edit Asset</h3>
      <ul class="steps">
        <li>Go to <strong>Inventory → Asset Master</strong>.</li>
        <li>Click <strong>+ New Asset</strong>.</li>
        <li>Fill in <span class="field">Asset Code</span>, <span class="field">Asset Name</span>, <span class="field">Asset Type</span>, <span class="field">Serial Number</span>, <span class="field">Purchase Date</span>, and <span class="field">Supplier</span>.</li>
        <li>Click <strong>Save Asset</strong>.</li>
      </ul>
      <h3 class="sub-h" id="s3-2">3.2 Payment Terms</h3>
      <table>
        <tr><th>Payment Type</th><th>Behaviour</th></tr>
        <tr><td><strong>Full Payment</strong></td><td>One CreditorInvoice created for the full balance.</td></tr>
        <tr><td><strong>Monthly</strong></td><td>Installment schedule auto-generated.</td></tr>
      </table>
      <h3 class="sub-h" id="s3-3">3.3 Vehicle-Specific Fields</h3>
      <table>
        <tr><th>Field</th><th>Description</th></tr>
        <tr><td><span class="field">Road Tax Renewal Date</span></td><td>Date when road tax expires / needs renewal</td></tr>
        <tr><td><span class="field">Insurance Renewal Date</span></td><td>Vehicle insurance expiry date</td></tr>
        <tr><td><span class="field">Service Last Date</span></td><td>Date of last service (next due = +3 months)</td></tr>
      </table>
    </div>
    <div class="section" id="s4">
      <div class="section-header"><div class="num">4</div><h2>Purchase Flow</h2></div>
      <h3 class="sub-h" id="s4-1">4.1 Purchase Requisition (PR)</h3>
      <ul class="steps">
        <li>Go to <strong>Inventory → Purchase Requisition → New PR</strong>.</li>
        <li>Add items with quantity and estimated price.</li>
        <li>Click <strong>Submit for Approval</strong>.</li>
        <li>Approver approves → Status = Approved → PO can be created.</li>
      </ul>
      <h3 class="sub-h" id="s4-2">4.2 Purchase Order (PO)</h3>
      <ul class="steps">
        <li>Go to <strong>Inventory → Purchase Order → New PO</strong>.</li>
        <li>Link an Approved PR, select Supplier, confirm quantities and prices.</li>
        <li>Submit → Approve → PO is ready for GRN.</li>
      </ul>
      <h3 class="sub-h" id="s4-3">4.3 Goods Receipt Note (GRN)</h3>
      <ul class="steps">
        <li>Go to <strong>Inventory → Goods Receipt → New GRN</strong>.</li>
        <li>Link an Approved PO, enter received quantities.</li>
        <li>Save — stock is updated in the Stock Ledger automatically.</li>
      </ul>
      <div class="tip-box">💡 GRN automatically creates a CreditorInvoice in Finance → Payments.</div>
    </div>
    <div class="section" id="s5">
      <div class="section-header"><div class="num">5</div><h2>Stock Operations</h2></div>
      <h3 class="sub-h" id="s5-1">5.1 Stock Issue</h3>
      <p>Issue stock to employees or departments. Go to <strong>Inventory → Stock Issue → New Issue</strong>, select warehouse, item, quantity, and recipient. Save to deduct stock.</p>
      <h3 class="sub-h" id="s5-2">5.2 Stock Transfer</h3>
      <p>Move stock between warehouses. Go to <strong>Inventory → Stock Transfer</strong>, select source and destination warehouses, items, and quantities.</p>
      <h3 class="sub-h" id="s5-3">5.3 Stock Adjustment</h3>
      <p>Correct stock discrepancies. Go to <strong>Inventory → Stock Adjustment</strong>. Select Adjustment Type (Plus or Minus), item, and quantity. Submit for approval.</p>
      <div class="warn-box">⚠️ Stock Adjustment requires approval before the Stock Ledger is updated.</div>
    </div>
    <div class="section" id="s6">
      <div class="section-header"><div class="num">6</div><h2>Inventory Dashboard</h2></div>
      <p>The Inventory Dashboard gives a real-time snapshot of stock health, pending actions, and asset expiry alerts.</p>
      <h3 class="sub-h" id="s6-1">6.1 KPI Cards</h3>
      <table>
        <tr><th>Card</th><th>What it shows</th></tr>
        <tr><td>Total Items</td><td>Number of active stock items in Item Master</td></tr>
        <tr><td>Stock Value</td><td>Total value of all stock (Qty × Last Unit Cost)</td></tr>
        <tr><td>Total Stock Qty</td><td>Sum of all warehouse balances</td></tr>
        <tr><td>Low Stock Items</td><td>Items at or below their configured Reorder Level</td></tr>
        <tr><td>Pending Approvals</td><td>PR / PO / Stock Adj documents awaiting approval</td></tr>
        <tr><td>Pending Transfers</td><td>Stock transfers in the current month</td></tr>
      </table>
      <h3 class="sub-h" id="s6-2">6.2 Asset Expiry Alerts</h3>
      <p>Shows assets whose expiry dates fall within the <strong>next 30 days</strong>.</p>
      <table>
        <tr><th>Badge colour</th><th>Expiry type</th></tr>
        <tr><td><span class="badge badge-blue">Road Tax</span></td><td>Road tax renewal date</td></tr>
        <tr><td><span class="badge badge-purple">Insurance</span></td><td>Insurance renewal date</td></tr>
        <tr><td><span class="badge badge-orange">Service</span></td><td>Service last date + 3 months</td></tr>
      </table>
    </div>
    <div class="section" id="s7">
      <div class="section-header"><div class="num">7</div><h2>Reports</h2></div>
      <table>
        <tr><th>Report</th><th>Location</th><th>Description</th></tr>
        <tr><td>Stock Ledger</td><td>Inventory → Reports</td><td>Full transaction history per item/warehouse</td></tr>
        <tr><td>Current Stock</td><td>Inventory → Reports</td><td>Current balance per item per warehouse</td></tr>
        <tr><td>Stock Movement</td><td>Inventory → Reports</td><td>Inward / Outward summary by date range</td></tr>
        <tr><td>Low Stock Report</td><td>Inventory → Reports</td><td>Items below reorder level</td></tr>
        <tr><td>Supplier Purchase Report</td><td>Inventory → Reports</td><td>Purchase summary by supplier</td></tr>
      </table>
    </div>
    <div class="section" id="s8">
      <div class="section-header"><div class="num">8</div><h2>FAQ &amp; Troubleshooting</h2></div>
      <table>
        <tr><th>Issue</th><th>Solution</th></tr>
        <tr><td>User Manual opens login page</td><td>Fixed — manual now opens directly without server request.</td></tr>
        <tr><td>Low Stock Alert count is 0 but items are low</td><td>Set Reorder Level in Item Master for those items.</td></tr>
        <tr><td>Report shows "No data found"</td><td>Check the date range and warehouse selection.</td></tr>
        <tr><td>PR / PO approval not moving forward</td><td>Check Approval Routing in Administration → Approval Configuration.</td></tr>
      </table>
      <div class="info-box">ℹ️ For further assistance, contact your system administrator or the OBMS support team.</div>
    </div>
  </main>
</div>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.target   = '_blank';
    a.rel      = 'noopener';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}

