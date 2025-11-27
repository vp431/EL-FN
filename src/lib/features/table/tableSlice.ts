import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type SortDirection = 'asc' | 'desc' | null;
export type SortKey = 'name' | 'price' | 'change' | 'volume' | 'liquidity' | 'marketCap' | null;

interface TableState {
    sortBy: SortKey;
    sortDirection: SortDirection;
    activeTab: 'new-pairs' | 'final-stretch' | 'migrated';
    searchQuery: string;
}

const defaultState: TableState = {
    sortBy: null,
    sortDirection: null,
    activeTab: 'new-pairs',
    searchQuery: '',
};

export const tableSlice = createSlice({
    name: 'table',
    initialState: defaultState,
    reducers: {
        setSort: (stateObj, actionData: PayloadAction<{ key: SortKey; direction: SortDirection }>) => {
            stateObj.sortBy = actionData.payload.key;
            stateObj.sortDirection = actionData.payload.direction;
        },
        setActiveTab: (stateObj, actionData: PayloadAction<TableState['activeTab']>) => {
            stateObj.activeTab = actionData.payload;
        },
        setSearchQuery: (stateObj, actionData: PayloadAction<string>) => {
            stateObj.searchQuery = actionData.payload;
        },
    },
});

export const { setSort, setActiveTab, setSearchQuery } = tableSlice.actions;
export default tableSlice.reducer;
