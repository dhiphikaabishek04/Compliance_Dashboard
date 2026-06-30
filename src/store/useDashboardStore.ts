import { create } from 'zustand';
import { ParsedDashboardData, ActiveBranch } from '../utils/excelParser';

interface DashboardState {
  datasets: ParsedDashboardData[];
  activeDatasetId: string | null;
  isLoading: boolean;
  activeTab: number; // 0 = Executive, 1 = Overview, 2 = Active Branches, 3 = Compliance, 4 = Changes, 5 = Virtual & Child, 6 = Timelines
  searchQuery: string;
  selectedDivision: string;
  selectedRegion: string;
  selectedType: string;
  selectedState: string;
  selectedComplianceStatus: string;
  selectedBranch: ActiveBranch | null;
  activeKpiFilter: string | null;
  addDatasets: (datasets: ParsedDashboardData[]) => void;
  setActiveDatasetId: (id: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setActiveTab: (tab: number) => void;
  setSearchQuery: (q: string) => void;
  setSelectedDivision: (d: string) => void;
  setSelectedRegion: (r: string) => void;
  setSelectedType: (t: string) => void;
  setSelectedState: (s: string) => void;
  setSelectedComplianceStatus: (status: string) => void;
  setSelectedBranch: (branch: ActiveBranch | null) => void;
  setActiveKpiFilter: (filter: string | null) => void;
  clearAllFilters: () => void;
  reset: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  datasets: [],
  activeDatasetId: null,
  isLoading: false,
  activeTab: 0,
  searchQuery: '',
  selectedDivision: '',
  selectedRegion: '',
  selectedType: '',
  selectedState: '',
  selectedComplianceStatus: '',
  selectedBranch: null,
  activeKpiFilter: null,
  addDatasets: (datasets) => set((state) => ({ 
    datasets: [...state.datasets, ...datasets], 
    activeDatasetId: state.activeDatasetId || (datasets.length > 0 ? datasets[0].id : null)
  })),
  setActiveDatasetId: (activeDatasetId) => set({ activeDatasetId }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedDivision: (selectedDivision) => set({ selectedDivision }),
  setSelectedRegion: (selectedRegion) => set({ selectedRegion }),
  setSelectedType: (selectedType) => set({ selectedType }),
  setSelectedState: (selectedState) => set({ selectedState }),
  setSelectedComplianceStatus: (selectedComplianceStatus) => set({ selectedComplianceStatus }),
  setSelectedBranch: (selectedBranch) => set({ selectedBranch }),
  setActiveKpiFilter: (activeKpiFilter) => set({ activeKpiFilter }),
  clearAllFilters: () => set({
    searchQuery: '',
    selectedDivision: '',
    selectedRegion: '',
    selectedType: '',
    selectedState: '',
    selectedComplianceStatus: '',
    activeKpiFilter: null
  }),
  reset: () => set({
    datasets: [],
    activeDatasetId: null,
    isLoading: false,
    activeTab: 0,
    searchQuery: '',
    selectedDivision: '',
    selectedRegion: '',
    selectedType: '',
    selectedState: '',
    selectedComplianceStatus: '',
    selectedBranch: null,
    activeKpiFilter: null
  })
}));
