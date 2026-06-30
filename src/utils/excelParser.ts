import * as XLSX from 'xlsx';

export interface ActiveBranch {
  sno: string | number;
  formab: string;
  division: string;
  state: string;
  region: string;
  opened: string | Date;
  code: string;
  ramco: string;
  type: string;
  reg: string;
  sce_app: string;
  sce_status: string;
  sce_validity: string | Date;
  tl: string;
  tl_app: string;
  tl_status: string;
  tl_validity: string | Date;
  clrarc: string;
  clrarc_app: string;
  clrarc_liable: string;
  clrarc_status: string;
  clralic: string;
  clralic_app: string;
  clralic_status: string;
  address: string;
  contact: string;
}

export interface ClosedBranch {
  reason: string;
  wef: string | Date;
  division: string;
  state: string;
  region: string;
  ramco: string;
  opened: string | Date;
}

export interface ShiftedBranch {
  wef: string | Date;
  code: string;
  division: string;
  state: string;
}

export interface ProposedBranch {
  sno: string | number;
  code: string;
  division: string;
  state: string;
  region: string;
  type: string;
}

export interface VirtualBranch {
  code: string;
  count: number;
  category: string;
  mappedTo: string;
  note: string;
}

export interface ScorecardEntry {
  name: string;
  overall: string;
  app: string;
  na: string;
  avail: string;
  pending: string;
  percentage: number;
}

export interface ParsedDashboardData {
  id: string;
  monthLabel: string;
  filename: string;
  activeBranches: ActiveBranch[];
  closedBranches: ClosedBranch[];
  shiftedBranches: ShiftedBranch[];
  proposedBranches: ProposedBranch[];
  virtualBranches: VirtualBranch[];
  scorecard: ScorecardEntry[];
  summaryRaw: any[][];
}

// Dynamic header index finder
function getHeaderIndex(headerRow: any[], aliases: string[], defaultIdx: number): number {
  const cleanAliases = aliases.map(a => a.toLowerCase().trim());
  const idx = headerRow.findIndex(h => {
    const val = String(h || '').trim().toLowerCase();
    return cleanAliases.some(alias => val === alias || val.includes(alias));
  });
  return idx !== -1 ? idx : defaultIdx;
}

export function parseExcelWorkbook(wb: XLSX.WorkBook, filename: string): ParsedDashboardData {
  const sheets: Record<string, any[][]> = {};
  wb.SheetNames.forEach(name => {
    sheets[name] = XLSX.utils.sheet_to_json<any[]>(wb.Sheets[name], {
      header: 1,
      defval: '',
      raw: true
    }) as any[][];
  });

  // Find main active branch sheet
  const mainSheetName = wb.SheetNames.find(n => {
    const rows = sheets[n];
    return rows && rows[0] && rows[0].some(c => String(c).toLowerCase().includes('division'));
  }) || wb.SheetNames[1] || wb.SheetNames[0];

  const mainRows = sheets[mainSheetName] || [];
  const headerRow = mainRows[0] || [];

  // Dynamically resolve indices depending on header names
  const idxSno = getHeaderIndex(headerRow, ['s no', 'sno', '#', 'serial'], 0);
  const idxFormab = getHeaderIndex(headerRow, ['form a & b', 'form a&b', 'formab'], 1);
  const idxDivision = getHeaderIndex(headerRow, ['division', 'div'], 2);
  const idxState = getHeaderIndex(headerRow, ['state'], 3);
  const idxRegion = getHeaderIndex(headerRow, ['region'], 4);
  const idxOpened = getHeaderIndex(headerRow, ['date of opening', 'opening date', 'opened'], 5);
  const idxCode = getHeaderIndex(headerRow, ['code', 'branch code'], 6);
  const idxRamco = getHeaderIndex(headerRow, ['ramco code', 'ramco'], 7);
  const idxType = getHeaderIndex(headerRow, ['type', 'branch type'], 8);
  const idxReg = getHeaderIndex(headerRow, ['reg', 'registration'], 9);
  
  // Compliance indices
  const idxSceStatus = getHeaderIndex(headerRow, ['s&ce status', 'sce status', 'status'], 11);
  const idxSceValidity = getHeaderIndex(headerRow, ['s&ce validity', 'sce validity', 'validity'], 12);
  const idxTlStatus = getHeaderIndex(headerRow, ['tl status', 'status.1', 'trade license status'], 16);
  const idxTlValidity = getHeaderIndex(headerRow, ['tl validity', 'validity.1', 'trade license validity'], 17);
  const idxClrarcStatus = getHeaderIndex(headerRow, ['clra-rc status', 'clrarc status', 'status.2'], 22);
  const idxClralicStatus = getHeaderIndex(headerRow, ['clra-licence status', 'clralic status', 'status.3'], 27);
  
  const idxAddress = getHeaderIndex(headerRow, ['location address', 'address', 'location'], 30);
  const idxContact = getHeaderIndex(headerRow, ['contact persons', 'contact', 'persons'], 31);

  const activeBranches: ActiveBranch[] = mainRows.slice(1)
    .filter(r => r.some(c => c !== ''))
    .map((r, i) => ({
      sno: r[idxSno] || i + 1,
      formab: String(r[idxFormab] || ''),
      division: String(r[idxDivision] || ''),
      state: String(r[idxState] || ''),
      region: String(r[idxRegion] || ''),
      opened: r[idxOpened] || '',
      code: String(r[idxCode] || ''),
      ramco: String(r[idxRamco] || ''),
      type: String(r[idxType] || ''),
      reg: String(r[idxReg] || ''),
      sce_app: String(r[idxSceStatus - 1] || ''),
      sce_status: String(r[idxSceStatus] || ''),
      sce_validity: r[idxSceValidity] || '',
      tl: String(r[idxTlStatus - 2] || ''),
      tl_app: String(r[idxTlStatus - 1] || ''),
      tl_status: String(r[idxTlStatus] || ''),
      tl_validity: r[idxTlValidity] || '',
      clrarc: String(r[idxClrarcStatus - 3] || ''),
      clrarc_app: String(r[idxClrarcStatus - 2] || ''),
      clrarc_liable: String(r[idxClrarcStatus - 1] || ''),
      clrarc_status: String(r[idxClrarcStatus] || ''),
      clralic: String(r[idxClralicStatus - 2] || ''),
      clralic_app: String(r[idxClralicStatus - 1] || ''),
      clralic_status: String(r[idxClralicStatus] || ''),
      address: String(r[idxAddress] || ''),
      contact: String(r[idxContact] || '')
    }));

  const summaryRows = sheets[wb.SheetNames[0]] || [];

  const closedKey = wb.SheetNames.find(n => n.toLowerCase().includes('closed'));
  const closedRows = closedKey ? (sheets[closedKey] || []).slice(1).filter(r => r.some(c => c !== '')) : [];
  
  // Detect closed sheet columns dynamically
  const closedHeader = closedKey ? (sheets[closedKey] || [])[0] || [] : [];
  const cReason = getHeaderIndex(closedHeader, ['reason'], 1);
  const cWef = getHeaderIndex(closedHeader, ['wef', 'effective date'], 2);
  const cDiv = getHeaderIndex(closedHeader, ['division'], 4);
  const cState = getHeaderIndex(closedHeader, ['state'], 5);
  const cRegion = getHeaderIndex(closedHeader, ['region'], 6);
  const cRamco = getHeaderIndex(closedHeader, ['ramco code', 'ramco'], 9);
  const cOpened = getHeaderIndex(closedHeader, ['date of opening', 'opened'], 7);

  const closedBranches: ClosedBranch[] = closedRows.map(r => ({
    reason: String(r[cReason] || 'Unknown'),
    wef: r[cWef] || '',
    division: String(r[cDiv] || ''),
    state: String(r[cState] || ''),
    region: String(r[cRegion] || ''),
    ramco: String(r[cRamco] || ''),
    opened: r[cOpened] || ''
  }));

  const shiftedKey = wb.SheetNames.find(n => n.toLowerCase().includes('shift'));
  const shiftedRows = shiftedKey ? (sheets[shiftedKey] || []).slice(1).filter(r => r.some(c => c !== '')) : [];
  
  const shiftedHeader = shiftedKey ? (sheets[shiftedKey] || [])[0] || [] : [];
  const sWef = getHeaderIndex(shiftedHeader, ['wef', 'effective date'], 2);
  const sCode = getHeaderIndex(shiftedHeader, ['new code', 'code'], 6);
  const sDiv = getHeaderIndex(shiftedHeader, ['division'], 4);
  const sState = getHeaderIndex(shiftedHeader, ['state'], 5);

  const shiftedBranches: ShiftedBranch[] = shiftedRows.map(r => ({
    wef: r[sWef] || '',
    code: String(r[sCode] || r[8] || ''),
    division: String(r[sDiv] || ''),
    state: String(r[sState] || '')
  }));

  const newKey = wb.SheetNames.find(n => n.toLowerCase().includes('new') || n.toLowerCase().includes('proposed'));
  const newRows = newKey ? (sheets[newKey] || []).slice(1).filter(r => r.some(c => c !== '')) : [];
  
  const newHeader = newKey ? (sheets[newKey] || [])[0] || [] : [];
  const nSno = getHeaderIndex(newHeader, ['s no', 'sno', '#'], 0);
  const nCode = getHeaderIndex(newHeader, ['code', 'proposed code'], 6);
  const nDiv = getHeaderIndex(newHeader, ['division'], 2);
  const nState = getHeaderIndex(newHeader, ['state'], 3);
  const nRegion = getHeaderIndex(newHeader, ['region'], 4);
  const nType = getHeaderIndex(newHeader, ['type'], 8);

  const proposedBranches: ProposedBranch[] = newRows.map((r, i) => ({
    sno: r[nSno] || i + 1,
    code: String(r[nCode] || ''),
    division: String(r[nDiv] || ''),
    state: String(r[nState] || ''),
    region: String(r[nRegion] || ''),
    type: String(r[nType] || '')
  }));

  const virtKey = wb.SheetNames.find(n => n.toLowerCase().includes('virtual') || n.toLowerCase().includes('child'));
  const virtRows = virtKey ? (sheets[virtKey] || []).slice(1).filter(r => r.some(c => c !== '')) : [];
  const virtualBranches: VirtualBranch[] = virtRows.map(r => ({
    code: String(r[0] || ''),
    count: parseFloat(r[1]) || 0,
    category: String(r[2] || ''),
    mappedTo: String(r[3] || ''),
    note: String(r[4] || '')
  }));

  // Parse Scorecard from Summary Sheet (specifically rows 13 to 17 in the HTML)
  const acts = [
    { name: 'S&CE Registration', row: 13 },
    { name: 'Factory Registration', row: 14 },
    { name: 'CLRA – Licence', row: 15 },
    { name: 'CLRA – RC', row: 16 },
    { name: 'Trade Licence', row: 17 }
  ];

  const scorecard: ScorecardEntry[] = [];
  acts.forEach(act => {
    const r = summaryRows[act.row];
    if (r) {
      const pctVal = parseFloat(r[14]);
      scorecard.push({
        name: act.name,
        overall: String(r[3] || '—'),
        app: String(r[4] || '—'),
        na: String(r[5] || '—'),
        avail: String(r[6] || '—'),
        pending: String(r[13] || '—'),
        percentage: isNaN(pctVal) ? 0 : pctVal
      });
    }
  });

  // Try to extract a month-year from the filename (e.g., "BranchMaster_June2024.xlsx" -> "June 2024")
  const match = filename.match(/([a-zA-Z]+)[_\s]*(\d{4})/);
  const monthLabel = match ? `${match[1]} ${match[2]}` : filename.replace(/\.[^/.]+$/, "");

  return {
    id: Math.random().toString(36).substring(2, 9),
    monthLabel,
    filename,
    activeBranches,
    closedBranches,
    shiftedBranches,
    proposedBranches,
    virtualBranches,
    scorecard,
    summaryRaw: summaryRows
  };
}

export function formatIndianDate(v: any): string {
  if (!v) return '—';
  try {
    const d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return String(v);
  }
}
