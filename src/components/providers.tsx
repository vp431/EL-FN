'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { store } from '@/lib/store';
import { useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
    const [reactQueryClient] = useState(() => new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 60 * 1000,
            },
        },
    }));

    return (
        <Provider store={store}>
            <QueryClientProvider client={reactQueryClient}>
                {children}
            </QueryClientProvider>
        </Provider>
    );
}
