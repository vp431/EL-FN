'use client';

import { useTokenData } from '@/hooks/useTokenData';
import { PriceCell } from './PriceCell';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, useMemo } from 'react';
import { mockWebSocketService, TokenUpdate } from '@/services/websocket';
import { Token } from '@/types/token';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/lib/store';
import { setSort, SortKey } from '@/lib/features/table/tableSlice';
import { TableToolbar } from './TableToolbar';
import { ArrowUpDown, ArrowUp, ArrowDown, MoreHorizontal, Info, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export const TokenTable = () => {
    const { data: initialTokens, isLoading } = useTokenData();
    const [assetData, setAssetData] = useState<Token[]>([]);
    const dispatchAction = useDispatch();
    const { sortBy, sortDirection, activeTab, searchQuery } = useSelector((stateObj: RootState) => stateObj.table);

    useEffect(() => {
        if (initialTokens) {
            setAssetData(initialTokens);
            const idList = initialTokens.map(item => item.id);
            mockWebSocketService.setTokenIds(idList);
        }
    }, [initialTokens]);

    useEffect(() => {
        const processUpdates = (refreshData: TokenUpdate[]) => {
            setAssetData(existingData => {
                const modifiedData = [...existingData];
                refreshData.forEach(dataPoint => {
                    const position = modifiedData.findIndex(item => item.id === dataPoint.id);
                    if (position !== -1) {
                        modifiedData[position] = {
                            ...modifiedData[position],
                            price: modifiedData[position].price * (1 + dataPoint.change / 100),
                            change24h: modifiedData[position].change24h + dataPoint.change
                        };
                    }
                });
                return modifiedData;
            });
        };

        const unsubscribeFn = mockWebSocketService.subscribe(processUpdates);
        mockWebSocketService.connect();

        return () => {
            unsubscribeFn();
            mockWebSocketService.disconnect();
        };
    }, []);

    const processedAssets = useMemo(() => {
        let outputList = [...assetData];

        if (activeTab === 'new-pairs') {
            outputList = outputList.filter(item => item.isNew);
        } else if (activeTab === 'final-stretch') {
            outputList = outputList.filter(item => !item.isNew && item.marketCap < 5000000);
        } else {
            outputList = outputList.filter(item => !item.isNew && item.marketCap >= 5000000);
        }

        if (searchQuery) {
            const searchTerm = searchQuery.toLowerCase();
            outputList = outputList.filter(item =>
                item.name.toLowerCase().includes(searchTerm) ||
                item.symbol.toLowerCase().includes(searchTerm)
            );
        }

        if (sortBy && sortDirection) {
            outputList.sort((firstItem, secondItem) => {
                const firstVal = firstItem[sortBy as keyof Token];
                const secondVal = secondItem[sortBy as keyof Token];

                if (typeof firstVal === 'number' && typeof secondVal === 'number') {
                    return sortDirection === 'asc' ? firstVal - secondVal : secondVal - firstVal;
                }
                return 0;
            });
        }

        return outputList;
    }, [assetData, activeTab, searchQuery, sortBy, sortDirection]);

    const handleSort = (sortKey: SortKey) => {
        const isAscending = sortBy === sortKey && sortDirection === 'asc';
        dispatchAction(setSort({ key: sortKey, direction: isAscending ? 'desc' : 'asc' }));
    };

    const SortIcon = ({ column }: { column: SortKey }) => {
        if (sortBy !== column) return <ArrowUpDown className="ml-2 h-4 w-4 text-muted-foreground/50" />;
        return sortDirection === 'asc'
            ? <ArrowUp className="ml-2 h-4 w-4 text-primary" />
            : <ArrowDown className="ml-2 h-4 w-4 text-primary" />;
    };

    if (isLoading) {
        return (
            <div className="space-y-4">
                <div className="flex justify-between mb-6">
                    <Skeleton className="h-10 w-[400px]" />
                    <Skeleton className="h-10 w-72" />
                </div>
                {Array.from({ length: 10 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-16 w-full" />
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <TableToolbar />
            <div className="rounded-md border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow className="hover:bg-transparent">
                            <TableHead className="w-[100px]"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {processedAssets.map((assetItem) => (
                            <TableRow key={assetItem.id} className="group hover:bg-muted/50 transition-colors">
                                <TableCell className="font-medium">
                                    <div className="flex items-center gap-3">
                                        <img src={assetItem.logoUrl} alt={assetItem.name} className="w-8 h-8 rounded-full ring-2 ring-border" />
                                        <div className="flex flex-col">
                                            <span className="font-bold text-foreground">{assetItem.symbol}</span>
                                            <span className="text-xs text-muted-foreground">{assetItem.name}</span>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right font-mono">
                                    <PriceCell price={assetItem.price} />
                                </TableCell>
                                <TableCell className={`text-right font-mono font-medium ${assetItem.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {assetItem.change24h > 0 ? '+' : ''}{assetItem.change24h.toFixed(2)}%
                                </TableCell>
                                <TableCell className="text-right font-mono text-muted-foreground hidden md:table-cell">
                                    ${assetItem.volume24h.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </TableCell>
                                <TableCell className="text-right font-mono text-muted-foreground hidden lg:table-cell">
                                    ${assetItem.liquidity.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </TableCell>
                                <TableCell className="text-right font-mono text-muted-foreground hidden xl:table-cell">
                                    ${assetItem.marketCap.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8">
                                                        <Info className="h-4 w-4" />
                                                    </Button>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>View Details</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                        <Button variant="outline" size="sm" className="h-8 text-xs">
                                            Trade
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                        {processedAssets.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                                    No tokens found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
};
