type DataCallback = (data: TokenUpdate[]) => void;

export interface TokenUpdate {
    id: string;
    price: number;
    change: number;
}

export class MockWebSocket {
    private callbackList: DataCallback[] = [];
    private timerId: NodeJS.Timeout | null = null;
    private assetIds: string[] = [];

    constructor(assetIds: string[]) {
        this.assetIds = assetIds;
    }

    setTokenIds(assetIds: string[]) {
        this.assetIds = assetIds;
    }

    connect() {
        if (this.timerId) return;

        this.timerId = setInterval(() => {
            if (this.assetIds.length === 0) return;
            const refreshData = this.generateUpdates();
            this.notify(refreshData);
        }, 1000);
    }

    disconnect() {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    subscribe(callback: DataCallback) {
        this.callbackList.push(callback);
        return () => {
            this.callbackList = this.callbackList.filter(cb => cb !== callback);
        };
    }

    private notify(payload: TokenUpdate[]) {
        this.callbackList.forEach(callback => callback(payload));
    }

    private generateUpdates(): TokenUpdate[] {
        const updateCount = Math.floor(this.assetIds.length * 0.2) + 1;
        const refreshData: TokenUpdate[] = [];

        for (let idx = 0; idx < updateCount; idx++) {
            const selectedId = this.assetIds[Math.floor(Math.random() * this.assetIds.length)];
            const deltaValue = (Math.random() * 0.04) - 0.02;

            refreshData.push({
                id: selectedId,
                price: 0,
                change: deltaValue * 100,
            });
        }
        return refreshData;
    }
}

export const mockWebSocketService = new MockWebSocket([]);
